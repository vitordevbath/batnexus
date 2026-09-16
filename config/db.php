<?php


$dbLocalConfigPath = __DIR__ . '/local.php';

if (!file_exists($dbLocalConfigPath)) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'config/local.php não encontrado. Copie config/local.php.example e preencha suas credenciais locais.',
    ]);
    exit;
}

$dbConfig = require $dbLocalConfigPath;

$dsn = "mysql:host={$dbConfig['host']};dbname={$dbConfig['dbname']};charset={$dbConfig['charset']}";

$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $dbConfig['user'], $dbConfig['pass'], $options);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Falha na conexão com o banco de dados.',
    ]);
    exit;
}
