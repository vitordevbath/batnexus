<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';
require_login_api();

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGetEntregadores($pdo);
        break;
    case 'POST':
        handleCreateEntregador($pdo);
        break;
    case 'PUT':
        handleUpdateEntregador($pdo);
        break;
    case 'DELETE':
        handleDeleteEntregador($pdo);
        break;
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
}

function handleGetEntregadores(PDO $pdo): void
{
    $status = $_GET['status'] ?? null;

    if ($status !== null && $status !== '') {
        $stmt = $pdo->prepare('SELECT * FROM entregadores WHERE ativo = 1 AND status = :status ORDER BY nome ASC');
        $stmt->execute([':status' => $status]);
    } else {
        $stmt = $pdo->query('SELECT * FROM entregadores WHERE ativo = 1 ORDER BY nome ASC');
    }

    echo json_encode(['success' => true, 'message' => 'OK', 'data' => $stmt->fetchAll()]);
}

function handleCreateEntregador(PDO $pdo): void
{
    $input = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Corpo da requisição inválido.']);
        return;
    }

    $nome = trim((string) ($input['nome'] ?? ''));
    if ($nome === '') {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Nome do entregador é obrigatório.']);
        return;
    }

    $allowedStatus = ['disponivel', 'em_entrega', 'offline'];
    $status = in_array($input['status'] ?? '', $allowedStatus, true) ? $input['status'] : 'offline';

    $stmt = $pdo->prepare(
        'INSERT INTO entregadores (nome, cpf, telefone, veiculo, placa, status)
         VALUES (:nome, :cpf, :telefone, :veiculo, :placa, :status)'
    );
    $stmt->execute([
        ':nome'     => $nome,
        ':cpf'      => trim((string) ($input['cpf'] ?? '')) ?: null,
        ':telefone' => trim((string) ($input['telefone'] ?? '')) ?: null,
        ':veiculo'  => trim((string) ($input['veiculo'] ?? '')) ?: null,
        ':placa'    => trim((string) ($input['placa'] ?? '')) ?: null,
        ':status'   => $status,
    ]);

    $entregadorId = (int) $pdo->lastInsertId();
    log_security_event($pdo, 'crud_create', "Criou entregador #{$entregadorId}");

    echo json_encode(['success' => true, 'message' => 'Entregador criado com sucesso.', 'data' => ['id' => $entregadorId]]);
}

function handleUpdateEntregador(PDO $pdo): void
{
    $input = json_decode((string) file_get_contents('php://input'), true);
    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

    if (!$id) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'ID do entregador é obrigatório.']);
        return;
    }

    $fields = [];
    $params = [':id' => $id];

    foreach (['nome', 'cpf', 'telefone', 'veiculo', 'placa'] as $field) {
        if (array_key_exists($field, $input)) {
            $fields[] = "{$field} = :{$field}";
            $params[":{$field}"] = trim((string) $input[$field]) ?: null;
        }
    }

    if (isset($input['status'])) {
        $allowedStatus = ['disponivel', 'em_entrega', 'offline'];
        if (!in_array($input['status'], $allowedStatus, true)) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Status inválido.']);
            return;
        }
        $fields[] = 'status = :status';
        $params[':status'] = $input['status'];
    }

    if (empty($fields)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Nenhum campo para atualizar.']);
        return;
    }

    $sql = 'UPDATE entregadores SET ' . implode(', ', $fields) . ' WHERE id = :id';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    log_security_event($pdo, 'crud_update', "Atualizou entregador #{$id}");

    echo json_encode(['success' => true, 'message' => 'Entregador atualizado com sucesso.']);
}

function handleDeleteEntregador(PDO $pdo): void
{
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
    if (!$id) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'ID do entregador é obrigatório.']);
        return;
    }

    $stmt = $pdo->prepare('UPDATE entregadores SET ativo = 0 WHERE id = :id');
    $stmt->execute([':id' => $id]);

    log_security_event($pdo, 'crud_delete', "Removeu (soft delete) entregador #{$id}");

    echo json_encode(['success' => true, 'message' => 'Entregador removido com sucesso.']);
}
