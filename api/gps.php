<?php
/**
 * Receives POST from the iPhone tracker page (public/tracker-mobile.php).
 * Deliberately no auth — the driver authenticates implicitly via the
 * unique driver_id link generated from the admin panel.
 */
header('Content-Type: application/json');
header('ngrok-skip-browser-warning: true');
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$input = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Corpo da requisição inválido.']);
    exit;
}

$driverId = filter_var($input['driver_id'] ?? null, FILTER_VALIDATE_INT);
$lat = filter_var($input['lat'] ?? null, FILTER_VALIDATE_FLOAT);
$lng = filter_var($input['lng'] ?? null, FILTER_VALIDATE_FLOAT);
$accuracy = isset($input['accuracy']) ? (float) $input['accuracy'] : null;

if (!$driverId || $lat === false || $lat === null || $lng === false || $lng === null) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'driver_id, lat e lng são obrigatórios.']);
    exit;
}

$driverStmt = $pdo->prepare('SELECT id FROM entregadores WHERE id = :id AND ativo = 1 LIMIT 1');
$driverStmt->execute([':id' => $driverId]);
if (!$driverStmt->fetch()) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Entregador não encontrado.']);
    exit;
}

$pedidoStmt = $pdo->prepare(
    "SELECT id FROM pedidos
     WHERE entregador_id = :driver_id AND status = 'em_transito' AND ativo = 1
     ORDER BY data_pedido DESC LIMIT 1"
);
$pedidoStmt->execute([':driver_id' => $driverId]);
$pedido = $pedidoStmt->fetch();

$insertStmt = $pdo->prepare(
    'INSERT INTO rastreamento_gps (entregador_id, pedido_id, latitude, longitude, accuracy)
     VALUES (:driver_id, :pedido_id, :lat, :lng, :accuracy)'
);
$insertStmt->execute([
    ':driver_id' => $driverId,
    ':pedido_id' => $pedido['id'] ?? null,
    ':lat'       => $lat,
    ':lng'       => $lng,
    ':accuracy'  => $accuracy,
]);

echo json_encode(['success' => true, 'message' => 'Posição registrada.']);
