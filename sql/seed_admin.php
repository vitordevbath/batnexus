<?php


require_once __DIR__ . '/../config/db.php';

$username = 'admin';
$plainPassword = 'admin123';
$hash = password_hash($plainPassword, PASSWORD_BCRYPT);

$stmt = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE username = :username');
$stmt->execute([
    ':hash' => $hash,
    ':username' => $username,
]);

if ($stmt->rowCount() > 0) {
    echo "Admin password set successfully. Login with {$username} / {$plainPassword}" . PHP_EOL;
} else {
    echo "No user updated — check that seeds.sql was imported first (missing 'admin' row)." . PHP_EOL;
}
