import { apiGet } from './api.js';
import { byId, escapeHtml, showToast } from './dom.js';
import type { Entregador, TrackingData } from './types.js';

const POLL_INTERVAL_MS = 3000;
const SELECT_DEBOUNCE_MS = 250;
const DEFAULT_CENTER: L.LatLngTuple = [-23.5505, -46.6333]; // São Paulo, SP

let map: L.LeafletMap | null = null;
let routeLine: L.Polyline | null = null;
let currentMarker: L.Marker | null = null;
let destinationMarker: L.Marker | null = null;
let destinationLine: L.Polyline | null = null;
let pollTimer: number | undefined;
let selectDebounceTimer: number | undefined;

// A dark tile set (CartoDB, free, no API key) so the map blends with
// the rest of the dashboard instead of a bright default OSM style.
const DARK_TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const DARK_TILE_ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

const PULSE_MARKER_ICON = L.divIcon({
    className: 'bn-map-marker',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
});

const DESTINATION_MARKER_ICON = L.divIcon({
    className: 'bn-map-marker-destino',
    iconSize: [20, 20],
    iconAnchor: [10, 20],
});

function ensureMapInitialized(): L.LeafletMap | null {
    const mapEl = document.getElementById('bn-tracking-map');
    if (!mapEl) {
        return null;
    }
    if (map !== null) {
        return map;
    }

    map = L.map('bn-tracking-map', { center: DEFAULT_CENTER, zoom: 13 }).setView(DEFAULT_CENTER, 13);
    L.tileLayer(DARK_TILE_URL, {
        attribution: DARK_TILE_ATTRIBUTION,
        subdomains: 'abcd',
        maxZoom: 20,
    }).addTo(map);

    return map;
}

async function fetchEntregadoresEmRota(): Promise<Entregador[]> {
    const res = await apiGet<Entregador[]>('/api/entregadores.php?status=em_entrega');
    if (!res.success) {
        showToast(res.message, 'danger');
    }
    return res.data ?? [];
}

function populateEntregadorSelect(entregadores: Entregador[]): void {
    const select = byId<HTMLSelectElement>('tracking-entregador-select');
    if (!select) {
        return;
    }

    if (entregadores.length === 0) {
        select.innerHTML = '<option value="">Nenhum entregador em rota no momento</option>';
        return;
    }

    select.innerHTML =
        '<option value="">Selecione um entregador em rota...</option>' +
        entregadores.map((e) => `<option value="${e.id}">${escapeHtml(e.nome)}</option>`).join('');
}

function formatKm(value: number): string {
    return `${value.toFixed(2)} km`;
}

function formatSpeed(value: number): string {
    return `${value.toFixed(1)} km/h`;
}

function formatEta(minutes: number): string {
    if (minutes < 0) {
        return '—';
    }
    return `${minutes} min`;
}

function renderTrackingStats(data: TrackingData | null): void {
    const distPercorrida = byId<HTMLElement>('stat-distancia-percorrida');
    const distRestante = byId<HTMLElement>('stat-distancia-restante');
    const velocidade = byId<HTMLElement>('stat-velocidade');
    const eta = byId<HTMLElement>('stat-eta');
    const progressBar = byId<HTMLDivElement>('tracking-progress-bar');
    const emptyState = byId<HTMLElement>('tracking-empty-state');

    if (data === null) {
        if (distPercorrida) distPercorrida.textContent = '—';
        if (distRestante) distRestante.textContent = '—';
        if (velocidade) velocidade.textContent = '—';
        if (eta) eta.textContent = '—';
        if (progressBar) progressBar.style.width = '0%';
        if (emptyState) emptyState.classList.remove('d-none');
        return;
    }

    if (emptyState) emptyState.classList.add('d-none');
    if (distPercorrida) distPercorrida.textContent = formatKm(data.distance_traveled);
    if (distRestante) distRestante.textContent = formatKm(data.distance_remaining);
    if (velocidade) velocidade.textContent = formatSpeed(data.avg_speed);
    if (eta) eta.textContent = formatEta(data.eta_minutes);

    if (progressBar) {
        const total = data.distance_traveled + data.distance_remaining;
        const percent = total > 0 ? Math.min(100, Math.round((data.distance_traveled / total) * 100)) : 0;
        progressBar.style.width = `${percent}%`;
    }
}

function buildDriverTooltip(data: TrackingData): string {
    const nome = escapeHtml(data.entregador_nome);
    const status = escapeHtml(data.pedido_status);
    const voceTag = data.is_self ? ' <strong>(Você)</strong>' : '';
    return `<strong>${nome}</strong>${voceTag}<br>Pedido: ${status}`;
}

function renderMap(data: TrackingData): void {
    const currentMap = ensureMapInitialized();
    if (currentMap === null || data.route_points.length === 0) {
        return;
    }

    const latLngs: L.LatLngTuple[] = data.route_points.map((p) => [p.lat, p.lng]);
    const lastPoint = latLngs[latLngs.length - 1];
    if (lastPoint === undefined) {
        return;
    }

    if (routeLine === null) {
        routeLine = L.polyline(latLngs, { color: '#f5c518' }).addTo(currentMap);
    } else {
        routeLine.setLatLngs(latLngs);
    }

    const tooltipHtml = buildDriverTooltip(data);
    if (currentMarker === null) {
        currentMarker = L.marker(lastPoint, { icon: PULSE_MARKER_ICON })
            .addTo(currentMap)
            .bindTooltip(tooltipHtml, { direction: 'top', offset: [0, -8] });
    } else {
        currentMarker.setLatLng(lastPoint);
        currentMarker.setTooltipContent(tooltipHtml);
    }

    const destination: L.LatLngTuple = [data.destino_lat, data.destino_lng];
    if (destinationMarker === null) {
        destinationMarker = L.marker(destination, { icon: DESTINATION_MARKER_ICON })
            .addTo(currentMap)
            .bindPopup(escapeHtml(data.endereco_entrega));
    } else {
        destinationMarker.setLatLng(destination);
        destinationMarker.setPopupContent(escapeHtml(data.endereco_entrega));
    }

    if (destinationLine === null) {
        destinationLine = L.polyline([lastPoint, destination], {
            color: '#00b4ff',
            weight: 3,
            dashArray: '8, 8',
        }).addTo(currentMap);
    } else {
        destinationLine.setLatLngs([lastPoint, destination]);
    }

    currentMap.setView(lastPoint, 14);
}

async function pollTracking(driverId: string): Promise<void> {
    const res = await apiGet<TrackingData | null>(`/api/tracking.php?driver_id=${driverId}`);
    if (!res.success) {
        showToast(res.message, 'danger');
        return;
    }

    const data = res.data ?? null;
    renderTrackingStats(data);
    if (data !== null) {
        renderMap(data);
    }
}

function stopPolling(): void {
    if (pollTimer !== undefined) {
        window.clearInterval(pollTimer);
        pollTimer = undefined;
    }
}

function startPolling(driverId: string): void {
    stopPolling();
    void pollTracking(driverId);
    pollTimer = window.setInterval(() => {
        void pollTracking(driverId);
    }, POLL_INTERVAL_MS);
}

function bindEvents(): void {
    const select = byId<HTMLSelectElement>('tracking-entregador-select');
    if (select) {
        select.addEventListener('change', () => {
            // Debounces the polling trigger itself (e.g. rapid arrow-key
            // cycling through options) — the GSAP layer is untouched here.
            window.clearTimeout(selectDebounceTimer);
            selectDebounceTimer = window.setTimeout(() => {
                if (select.value === '') {
                    stopPolling();
                    renderTrackingStats(null);
                    return;
                }
                ensureMapInitialized();
                startPolling(select.value);
            }, SELECT_DEBOUNCE_MS);
        });
    }
}

export async function init(): Promise<void> {
    bindEvents();
    const entregadores = await fetchEntregadoresEmRota();
    populateEntregadorSelect(entregadores);
}

export function cleanup(): void {
    window.clearTimeout(selectDebounceTimer);
    stopPolling();

    // #bn-tracking-map is about to be removed from the DOM by the SPA
    // content swap. Without tearing the Leaflet instance down, a later
    // visit to this page would reuse a map bound to a detached node.
    if (map !== null) {
        map.remove();
        map = null;
    }
    routeLine = null;
    currentMarker = null;
    destinationMarker = null;
    destinationLine = null;
}
