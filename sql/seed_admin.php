<?php
/**
 * One-time helper: hashes the demo admin password with PASSWORD_BCRYPT
 * and writes it into the users table already populated by seeds.sql.
 *
 * Usage (run once, after importing schema.sql + seeds.sql):
 *   php sql/seed_admin.php
 *
 * Demo login after running: admin / admin123
 */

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
