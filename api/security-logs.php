<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';
require_login_api();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$limit = isset($_GET['limit']) ? max(1, min(200, (int) $_GET['limit'])) : 50;

$logsStmt = $pdo->prepare(
    'SELECT id, event_type, user_id, username_tentativa, ip_address, detail, created_at
     FROM security_logs
     ORDER BY created_at DESC
     LIMIT :limit'
);
$logsStmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$logsStmt->execute();
$logs = $logsStmt->fetchAll();

$hourlyStmt = $pdo->query(
    "SELECT DATE_FORMAT(created_at, '%Y-%m-%d %H:00') AS hour_bucket, COUNT(*) AS total
     FROM security_logs
     WHERE created_at >= NOW() - INTERVAL 24 HOUR
     GROUP BY hour_bucket
     ORDER BY hour_bucket ASC"
);
$hourly = $hourlyStmt->fetchAll();

$ipStmt = $pdo->query(
    'SELECT ip_address, COUNT(*) AS total
     FROM security_logs
     GROUP BY ip_address
     ORDER BY total DESC
     LIMIT 10'
);
$ipFrequency = $ipStmt->fetchAll();

$failedSpikeStmt = $pdo->query(
    "SELECT COUNT(*) AS total FROM security_logs
     WHERE event_type = 'login_failed' AND created_at >= NOW() - INTERVAL 1 HOUR"
);
$failedSpike = (int) $failedSpikeStmt->fetchColumn();

echo json_encode([
    'success' => true,
    'message' => 'OK',
    'data' => [
        'logs'                         => $logs,
        'hourly'                       => $hourly,
        'ip_frequency'                 => $ipFrequency,
        'failed_login_alert'           => $failedSpike >= 3,
        'failed_login_count_last_hour' => $failedSpike,
    ],
]);
