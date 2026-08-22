<?php
/**
 * Feeds GPS points + destination into the C++ tracker engine
 * (engine/tracker) and returns distance/speed/ETA calculations
 * for the live map.
 */
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';
require_login_api();

$driverId = filter_input(INPUT_GET, 'driver_id', FILTER_VALIDATE_INT);
if (!$driverId) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'driver_id é obrigatório.']);
    exit;
}

$pointsStmt = $pdo->prepare(
    'SELECT latitude, longitude, UNIX_TIMESTAMP(timestamp_gps) AS ts
     FROM rastreamento_gps
     WHERE entregador_id = :driver_id
     ORDER BY timestamp_gps ASC
     LIMIT 200'
);
$pointsStmt->execute([':driver_id' => $driverId]);
$points = $pointsStmt->fetchAll();

$pedidoStmt = $pdo->prepare(
    "SELECT p.id, p.status, p.destino_lat, p.destino_lng, p.endereco_entrega,
            e.nome AS entregador_nome, e.user_id AS entregador_user_id
     FROM pedidos p
     INNER JOIN entregadores e ON e.id = p.entregador_id
     WHERE p.entregador_id = :driver_id AND p.status = 'em_transito' AND p.ativo = 1
     ORDER BY p.data_pedido DESC
     LIMIT 1"
);
$pedidoStmt->execute([':driver_id' => $driverId]);
$pedido = $pedidoStmt->fetch();

if (empty($points) || !$pedido || $pedido['destino_lat'] === null || $pedido['destino_lng'] === null) {
    echo json_encode([
        'success' => true,
        'message' => 'Sem dados de rastreamento suficientes para este entregador.',
        'data'    => null,
    ]);
    exit;
}

$payload = json_encode([
    'points' => array_map(static function (array $p): array {
        return [
            'lat'       => (float) $p['latitude'],
            'lng'       => (float) $p['longitude'],
            'timestamp' => (int) $p['ts'],
        ];
    }, $points),
    'destination' => [
        'lat' => (float) $pedido['destino_lat'],
        'lng' => (float) $pedido['destino_lng'],
    ],
]);

$binary = realpath(__DIR__ . '/../engine/tracker') ?: realpath(__DIR__ . '/../engine/tracker.exe');

if ($binary === false) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Engine de rastreamento não encontrada. Compile engine/tracker.cpp.',
    ]);
    exit;
}

$descriptorSpec = [
    0 => ['pipe', 'r'],
    1 => ['pipe', 'w'],
    2 => ['pipe', 'w'],
];

$process = proc_open(escapeshellarg($binary), $descriptorSpec, $pipes);

$output = false;
if (is_resource($process)) {
    fwrite($pipes[0], $payload);
    fclose($pipes[0]);

    $output = stream_get_contents($pipes[1]);
    fclose($pipes[1]);
    fclose($pipes[2]);

    proc_close($process);
}

$result = json_decode((string) $output, true);

if (!is_array($result)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Falha ao processar dados de rastreamento no engine C++.']);
    exit;
}

$currentUser = current_user();

echo json_encode([
    'success' => true,
    'message' => 'OK',
    'data'    => array_merge($result, [
        'pedido_id'         => (int) $pedido['id'],
        'pedido_status'     => $pedido['status'],
        'endereco_entrega'  => $pedido['endereco_entrega'],
        'destino_lat'       => (float) $pedido['destino_lat'],
        'destino_lng'       => (float) $pedido['destino_lng'],
        'entregador_nome'   => $pedido['entregador_nome'],
        'is_self'           => $currentUser !== null && $pedido['entregador_user_id'] !== null
            && (int) $pedido['entregador_user_id'] === (int) $currentUser['id'],
    ]),
]);
