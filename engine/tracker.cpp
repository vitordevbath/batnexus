// BatNexus — GPS Tracking Engine
//
// Reads a JSON payload describing a driver's GPS breadcrumb trail and a
// delivery destination, computes distance/speed/ETA using the Haversine
// formula, and writes a JSON result to stdout.
//
// Input is accepted either as argv[1] or piped through stdin (as PHP
// calls it via proc_open(), and as shown in the manual testing example:
// `echo '{...}' | ./tracker`). stdin avoids Windows shell-escaping issues
// with embedded quotes in the JSON payload.
//
// Build: g++ -O2 -o engine/tracker engine/tracker.cpp -lm
//
// Input shape:
//   { "points": [{"lat":.., "lng":.., "timestamp":..}, ...],
//     "destination": {"lat":.., "lng":..} }
//
// Output shape:
//   { "distance_traveled": <km>, "distance_remaining": <km>,
//     "avg_speed": <km/h>, "eta_minutes": <int>,
//     "route_points": [{"lat":.., "lng":..}, ...] }

#include <cctype>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
#include <map>
#include <stdexcept>
#include <memory>

// ------------------------------------------------------------
// Minimal JSON parser (object / array / string / number / bool / null)
// Sufficient for the fixed tracker payload shape — no external deps,
// so the file compiles standalone with a single g++ command.
// ------------------------------------------------------------
struct JsonValue {
    enum class Type { Null, Bool, Number, String, Array, Object };
    Type type = Type::Null;

    bool boolValue = false;
    double numberValue = 0.0;
    std::string stringValue;
    std::vector<JsonValue> arrayValue;
    std::map<std::string, JsonValue> objectValue;

    bool isNull() const { return type == Type::Null; }

    double asNumber(double fallback = 0.0) const {
        return type == Type::Number ? numberValue : fallback;
    }

    const JsonValue* find(const std::string& key) const {
        if (type != Type::Object) return nullptr;
        auto it = objectValue.find(key);
        return it == objectValue.end() ? nullptr : &it->second;
    }
};

class JsonParser {
public:
    explicit JsonParser(const std::string& text) : s(text), pos(0) {}

    JsonValue parse() {
        skipWhitespace();
        JsonValue v = parseValue();
        return v;
    }

private:
    const std::string& s;
    size_t pos;

    void skipWhitespace() {
        while (pos < s.size() && std::isspace(static_cast<unsigned char>(s[pos]))) pos++;
    }

    char peek() const { return pos < s.size() ? s[pos] : '\0'; }

    char consume() {
        if (pos >= s.size()) throw std::runtime_error("Unexpected end of JSON input");
        return s[pos++];
    }

    void expect(char c) {
        skipWhitespace();
        if (peek() != c) throw std::runtime_error(std::string("Expected '") + c + "' in JSON input");
        pos++;
    }

    JsonValue parseValue() {
        skipWhitespace();
        char c = peek();
        if (c == '{') return parseObject();
        if (c == '[') return parseArray();
        if (c == '"') return parseString();
        if (c == 't' || c == 'f') return parseBool();
        if (c == 'n') return parseNull();
        return parseNumber();
    }

    JsonValue parseObject() {
        JsonValue v;
        v.type = JsonValue::Type::Object;
        expect('{');
        skipWhitespace();
        if (peek() == '}') { pos++; return v; }

        while (true) {
            skipWhitespace();
            JsonValue key = parseString();
            skipWhitespace();
            expect(':');
            JsonValue value = parseValue();
            v.objectValue[key.stringValue] = value;
            skipWhitespace();
            if (peek() == ',') { pos++; continue; }
            break;
        }
        expect('}');
        return v;
    }

    JsonValue parseArray() {
        JsonValue v;
        v.type = JsonValue::Type::Array;
        expect('[');
        skipWhitespace();
        if (peek() == ']') { pos++; return v; }

        while (true) {
            JsonValue value = parseValue();
            v.arrayValue.push_back(value);
            skipWhitespace();
            if (peek() == ',') { pos++; continue; }
            break;
        }
        expect(']');
        return v;
    }

    JsonValue parseString() {
        JsonValue v;
        v.type = JsonValue::Type::String;
        expect('"');
        std::string out;
        while (true) {
            char c = consume();
            if (c == '"') break;
            if (c == '\\') {
                char esc = consume();
                switch (esc) {
                    case 'n': out += '\n'; break;
                    case 't': out += '\t'; break;
                    case 'r': out += '\r'; break;
                    case '"': out += '"'; break;
                    case '\\': out += '\\'; break;
                    case '/': out += '/'; break;
                    default: out += esc; break;
                }
            } else {
                out += c;
            }
        }
        v.stringValue = out;
        return v;
    }

    JsonValue parseNumber() {
        JsonValue v;
        v.type = JsonValue::Type::Number;
        size_t start = pos;
        if (peek() == '-') pos++;
        while (pos < s.size() && (std::isdigit(static_cast<unsigned char>(s[pos])) ||
               s[pos] == '.' || s[pos] == 'e' || s[pos] == 'E' || s[pos] == '+' || s[pos] == '-')) {
            pos++;
        }
        v.numberValue = std::stod(s.substr(start, pos - start));
        return v;
    }

    JsonValue parseBool() {
        JsonValue v;
        v.type = JsonValue::Type::Bool;
        if (s.compare(pos, 4, "true") == 0) { v.boolValue = true; pos += 4; }
        else if (s.compare(pos, 5, "false") == 0) { v.boolValue = false; pos += 5; }
        else throw std::runtime_error("Invalid boolean literal in JSON input");
        return v;
    }

    JsonValue parseNull() {
        JsonValue v;
        v.type = JsonValue::Type::Null;
        if (s.compare(pos, 4, "null") == 0) { pos += 4; }
        else throw std::runtime_error("Invalid null literal in JSON input");
        return v;
    }
};

// ------------------------------------------------------------
// Geodesy
// ------------------------------------------------------------
struct GpsPoint {
    double lat;
    double lng;
    long long timestamp; // unix seconds
};

constexpr double EARTH_RADIUS_KM = 6371.0088;
constexpr double PI = 3.14159265358979323846;

double toRadians(double degrees) {
    return degrees * PI / 180.0;
}

// Haversine great-circle distance between two points, in kilometers.
double haversineKm(double lat1, double lng1, double lat2, double lng2) {
    double dLat = toRadians(lat2 - lat1);
    double dLng = toRadians(lng2 - lng1);

    double a = std::sin(dLat / 2) * std::sin(dLat / 2) +
               std::cos(toRadians(lat1)) * std::cos(toRadians(lat2)) *
               std::sin(dLng / 2) * std::sin(dLng / 2);

    double c = 2 * std::atan2(std::sqrt(a), std::sqrt(1 - a));
    return EARTH_RADIUS_KM * c;
}

// ------------------------------------------------------------
// Main
// ------------------------------------------------------------
std::string readAllStdin() {
    std::ostringstream ss;
    ss << std::cin.rdbuf();
    return ss.str();
}

void printErrorAndExit(const std::string& message) {
    std::cout << "{\"error\":\"" << message << "\"}" << std::endl;
    std::exit(1);
}

int main(int argc, char* argv[]) {
    std::string input;

    if (argc > 1) {
        input = argv[1];
    } else {
        input = readAllStdin();
    }

    if (input.empty()) {
        printErrorAndExit("Empty input");
    }

    JsonValue root;
    try {
        JsonParser parser(input);
        root = parser.parse();
    } catch (const std::exception& e) {
        printErrorAndExit(std::string("Invalid JSON: ") + e.what());
    }

    const JsonValue* pointsJson = root.find("points");
    const JsonValue* destinationJson = root.find("destination");

    if (pointsJson == nullptr || pointsJson->type != JsonValue::Type::Array || pointsJson->arrayValue.empty()) {
        printErrorAndExit("Missing or empty 'points' array");
    }
    if (destinationJson == nullptr || destinationJson->type != JsonValue::Type::Object) {
        printErrorAndExit("Missing 'destination' object");
    }

    std::vector<GpsPoint> points;
    points.reserve(pointsJson->arrayValue.size());
    for (const auto& p : pointsJson->arrayValue) {
        const JsonValue* lat = p.find("lat");
        const JsonValue* lng = p.find("lng");
        const JsonValue* ts = p.find("timestamp");
        if (lat == nullptr || lng == nullptr) continue;
        points.push_back(GpsPoint{
            lat->asNumber(),
            lng->asNumber(),
            ts != nullptr ? static_cast<long long>(ts->asNumber()) : 0LL
        });
    }

    if (points.empty()) {
        printErrorAndExit("No valid GPS points found");
    }

    double destLat = destinationJson->find("lat") ? destinationJson->find("lat")->asNumber() : 0.0;
    double destLng = destinationJson->find("lng") ? destinationJson->find("lng")->asNumber() : 0.0;

    // Distance traveled: sum of Haversine distance between consecutive points.
    double distanceTraveledKm = 0.0;
    for (size_t i = 1; i < points.size(); ++i) {
        distanceTraveledKm += haversineKm(points[i - 1].lat, points[i - 1].lng, points[i].lat, points[i].lng);
    }

    const GpsPoint& lastPoint = points.back();
    double distanceRemainingKm = haversineKm(lastPoint.lat, lastPoint.lng, destLat, destLng);

    // Average speed: total distance traveled / total elapsed time (hours).
    double avgSpeedKmh = 0.0;
    long long elapsedSeconds = points.back().timestamp - points.front().timestamp;
    if (elapsedSeconds > 0) {
        double elapsedHours = static_cast<double>(elapsedSeconds) / 3600.0;
        avgSpeedKmh = distanceTraveledKm / elapsedHours;
    }

    // ETA: remaining distance / average speed. -1 signals "unknown"
    // (not enough data yet) so the frontend can render a placeholder.
    int etaMinutes = -1;
    if (avgSpeedKmh > 0.01) {
        etaMinutes = static_cast<int>(std::round((distanceRemainingKm / avgSpeedKmh) * 60.0));
    }

    // ------------------------------------------------------------
    // Emit JSON result
    // ------------------------------------------------------------
    std::ostringstream out;
    out.precision(6);
    out << std::fixed;

    out << "{";
    out << "\"distance_traveled\":" << distanceTraveledKm << ",";
    out << "\"distance_remaining\":" << distanceRemainingKm << ",";
    out << "\"avg_speed\":" << avgSpeedKmh << ",";
    out << "\"eta_minutes\":" << etaMinutes << ",";
    out << "\"route_points\":[";
    for (size_t i = 0; i < points.size(); ++i) {
        if (i > 0) out << ",";
        out << "{\"lat\":" << points[i].lat << ",\"lng\":" << points[i].lng << "}";
    }
    out << "]";
    out << "}";

    std::cout << out.str() << std::endl;
    return 0;
}
