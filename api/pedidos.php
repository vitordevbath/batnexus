<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';
require_login_api();

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGetPedidos($pdo);
        break;
    case 'POST':
        handleCreatePedido($pdo);
        break;
    case 'PUT':
        handleUpdatePedido($pdo);
        break;
    case 'DELETE':
        handleDeletePedido($pdo);
        break;
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
}

function handleGetPedidos(PDO $pdo): void
{
    $status = $_GET['status'] ?? null;
    $limit  = isset($_GET['limit']) ? max(1, min(100, (int) $_GET['limit'])) : 20;
    $page   = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
    $offset = ($page - 1) * $limit;

    $stmt = $pdo->prepare('CALL sp_get_pedidos_paginados(:status, :limit, :offset)');
    $stmt->bindValue(':status', $status, $status === null || $status === '' ? PDO::PARAM_NULL : PDO::PARAM_STR);
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $pedidos = $stmt->fetchAll();
    $stmt->closeCursor();

    echo json_encode(['success' => true, 'message' => 'OK', 'data' => $pedidos]);
}

function handleCreatePedido(PDO $pdo): void
{
    $input = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Corpo da requisição inválido.']);
        return;
    }

    $clienteId       = filter_var($input['cliente_id'] ?? null, FILTER_VALIDATE_INT);
    $enderecoEntrega = trim((string) ($input['endereco_entrega'] ?? ''));
    $entregadorId    = !empty($input['entregador_id']) ? filter_var($input['entregador_id'], FILTER_VALIDATE_INT) : null;
    $destinoLat      = isset($input['destino_lat']) && $input['destino_lat'] !== '' ? (float) $input['destino_lat'] : null;
    $destinoLng      = isset($input['destino_lng']) && $input['destino_lng'] !== '' ? (float) $input['destino_lng'] : null;
    $observacoes     = isset($input['observacoes']) ? trim((string) $input['observacoes']) : null;
    $items           = is_array($input['items'] ?? null) ? $input['items'] : [];

    if (!$clienteId || $enderecoEntrega === '') {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Cliente e endereço de entrega são obrigatórios.']);
        return;
    }

    try {
        $pdo->beginTransaction();

        $stmt = $pdo->prepare(
            'INSERT INTO pedidos (cliente_id, entregador_id, endereco_entrega, destino_lat, destino_lng, observacoes)
             VALUES (:cliente_id, :entregador_id, :endereco_entrega, :destino_lat, :destino_lng, :observacoes)'
        );
        $stmt->execute([
            ':cliente_id'       => $clienteId,
            ':entregador_id'    => $entregadorId,
            ':endereco_entrega' => $enderecoEntrega,
            ':destino_lat'      => $destinoLat,
            ':destino_lng'      => $destinoLng,
            ':observacoes'      => $observacoes,
        ]);

        $pedidoId = (int) $pdo->lastInsertId();

        $itemStmt = $pdo->prepare(
            'INSERT INTO pedido_items (pedido_id, produto, quantidade, valor_unitario)
             VALUES (:pedido_id, :produto, :quantidade, :valor_unitario)'
        );
        foreach ($items as $item) {
            $produto = trim((string) ($item['produto'] ?? ''));
            if ($produto === '') {
                continue;
            }
            $itemStmt->execute([
                ':pedido_id'      => $pedidoId,
                ':produto'        => $produto,
                ':quantidade'     => max(1, (int) ($item['quantidade'] ?? 1)),
                ':valor_unitario' => max(0, (float) ($item['valor_unitario'] ?? 0)),
            ]);
        }

        $totalStmt = $pdo->prepare('CALL sp_atualizar_total_pedido(:pedido_id)');
        $totalStmt->bindValue(':pedido_id', $pedidoId, PDO::PARAM_INT);
        $totalStmt->execute();
        $totalStmt->closeCursor();

        $pdo->commit();
    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Erro ao criar pedido.']);
        return;
    }

    log_security_event($pdo, 'crud_create', "Criou pedido #{$pedidoId}");

    echo json_encode(['success' => true, 'message' => 'Pedido criado com sucesso.', 'data' => ['id' => $pedidoId]]);
}

function handleUpdatePedido(PDO $pdo): void
{
    $input = json_decode((string) file_get_contents('php://input'), true);
    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

    if (!$id) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'ID do pedido é obrigatório.']);
        return;
    }

    $fields = [];
    $params = [':id' => $id];

    if (isset($input['status'])) {
        $allowedStatus = ['pendente', 'em_preparo', 'em_transito', 'entregue', 'cancelado'];
        if (!in_array($input['status'], $allowedStatus, true)) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Status inválido.']);
            return;
        }
        $fields[] = 'status = :status';
        $params[':status'] = $input['status'];

        if ($input['status'] === 'em_transito') {
            $fields[] = 'data_saida = COALESCE(data_saida, NOW())';
        }
        if ($input['status'] === 'entregue') {
            $fields[] = 'data_entrega = NOW()';
        }
    }

    if (array_key_exists('entregador_id', $input)) {
        $fields[] = 'entregador_id = :entregador_id';
        $params[':entregador_id'] = !empty($input['entregador_id']) ? (int) $input['entregador_id'] : null;
    }

    if (empty($fields)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Nenhum campo para atualizar.']);
        return;
    }

    $sql = 'UPDATE pedidos SET ' . implode(', ', $fields) . ' WHERE id = :id';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    log_security_event($pdo, 'crud_update', "Atualizou pedido #{$id}");

    echo json_encode(['success' => true, 'message' => 'Pedido atualizado com sucesso.']);
}

function handleDeletePedido(PDO $pdo): void
{
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
    if (!$id) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'ID do pedido é obrigatório.']);
        return;
    }

    $stmt = $pdo->prepare('UPDATE pedidos SET ativo = 0 WHERE id = :id');
    $stmt->execute([':id' => $id]);

    log_security_event($pdo, 'crud_delete', "Removeu (soft delete) pedido #{$id}");

    echo json_encode(['success' => true, 'message' => 'Pedido removido com sucesso.']);
}
