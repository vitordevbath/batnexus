<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';
require_login_api();

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGetClientes($pdo);
        break;
    case 'POST':
        handleCreateCliente($pdo);
        break;
    case 'PUT':
        handleUpdateCliente($pdo);
        break;
    case 'DELETE':
        handleDeleteCliente($pdo);
        break;
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
}

function handleGetClientes(PDO $pdo): void
{
    $search = trim((string) ($_GET['search'] ?? ''));

    if ($search !== '') {
        $stmt = $pdo->prepare(
            'SELECT * FROM clientes WHERE ativo = 1 AND (nome LIKE :search OR email LIKE :search) ORDER BY nome ASC'
        );
        $stmt->execute([':search' => "%{$search}%"]);
    } else {
        $stmt = $pdo->query('SELECT * FROM clientes WHERE ativo = 1 ORDER BY nome ASC');
    }

    echo json_encode(['success' => true, 'message' => 'OK', 'data' => $stmt->fetchAll()]);
}

function handleCreateCliente(PDO $pdo): void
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
        echo json_encode(['success' => false, 'message' => 'Nome do cliente é obrigatório.']);
        return;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO clientes (nome, documento, email, telefone, endereco, cidade, estado, segmento)
         VALUES (:nome, :documento, :email, :telefone, :endereco, :cidade, :estado, :segmento)'
    );
    $stmt->execute([
        ':nome'      => $nome,
        ':documento' => trim((string) ($input['documento'] ?? '')) ?: null,
        ':email'     => trim((string) ($input['email'] ?? '')) ?: null,
        ':telefone'  => trim((string) ($input['telefone'] ?? '')) ?: null,
        ':endereco'  => trim((string) ($input['endereco'] ?? '')) ?: null,
        ':cidade'    => trim((string) ($input['cidade'] ?? '')) ?: null,
        ':estado'    => trim((string) ($input['estado'] ?? '')) ?: null,
        ':segmento'  => trim((string) ($input['segmento'] ?? '')) ?: null,
    ]);

    $clienteId = (int) $pdo->lastInsertId();
    log_security_event($pdo, 'crud_create', "Criou cliente #{$clienteId}");

    echo json_encode(['success' => true, 'message' => 'Cliente criado com sucesso.', 'data' => ['id' => $clienteId]]);
}

function handleUpdateCliente(PDO $pdo): void
{
    $input = json_decode((string) file_get_contents('php://input'), true);
    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

    if (!$id) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'ID do cliente é obrigatório.']);
        return;
    }

    $allowedFields = ['nome', 'documento', 'email', 'telefone', 'endereco', 'cidade', 'estado', 'segmento'];
    $fields = [];
    $params = [':id' => $id];

    foreach ($allowedFields as $field) {
        if (array_key_exists($field, $input)) {
            $fields[] = "{$field} = :{$field}";
            $params[":{$field}"] = trim((string) $input[$field]) ?: null;
        }
    }

    if (empty($fields)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Nenhum campo para atualizar.']);
        return;
    }

    $sql = 'UPDATE clientes SET ' . implode(', ', $fields) . ' WHERE id = :id';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    log_security_event($pdo, 'crud_update', "Atualizou cliente #{$id}");

    echo json_encode(['success' => true, 'message' => 'Cliente atualizado com sucesso.']);
}

function handleDeleteCliente(PDO $pdo): void
{
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
    if (!$id) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'ID do cliente é obrigatório.']);
        return;
    }

    $stmt = $pdo->prepare('UPDATE clientes SET ativo = 0 WHERE id = :id');
    $stmt->execute([':id' => $id]);

    log_security_event($pdo, 'crud_delete', "Removeu (soft delete) cliente #{$id}");

    echo json_encode(['success' => true, 'message' => 'Cliente removido com sucesso.']);
}
