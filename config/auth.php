<?php
/**
 * Session-based auth middleware. Plain functions only (no OOP),
 * matching the rest of the BatNexus backend.
 *
 * Pages:  require_once '../config/auth.php'; require_login();
 * APIs:   require_once '../config/auth.php'; require_login_api();
 */

function ensure_session_started(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

function is_logged_in(): bool
{
    ensure_session_started();
    return isset($_SESSION['user_id']);
}

function current_user(): ?array
{
    ensure_session_started();
    if (!is_logged_in()) {
        return null;
    }
    return [
        'id'       => $_SESSION['user_id'],
        'username' => $_SESSION['username'],
        'nome'     => $_SESSION['nome'],
        'cargo'    => $_SESSION['cargo'],
    ];
}

function client_ip(): string
{
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}

/**
 * Writes an event to security_logs. $detail is a short human-readable
 * description; user_id is pulled from the session automatically when
 * available.
 */
function log_security_event(PDO $pdo, string $eventType, ?string $detail = null, ?string $usernameTentativa = null): void
{
    ensure_session_started();
    $userId = $_SESSION['user_id'] ?? null;

    $stmt = $pdo->prepare(
        'INSERT INTO security_logs (event_type, user_id, username_tentativa, ip_address, detail)
         VALUES (:event_type, :user_id, :username_tentativa, :ip_address, :detail)'
    );
    $stmt->execute([
        ':event_type'         => $eventType,
        ':user_id'            => $userId,
        ':username_tentativa' => $usernameTentativa,
        ':ip_address'         => client_ip(),
        ':detail'             => $detail,
    ]);
}

/**
 * Protects a full HTML page. Redirects unauthenticated users to the
 * login page and logs the denied access attempt.
 */
function require_login(): void
{
    if (!is_logged_in()) {
        header('Location: /index.php');
        exit;
    }
}

/**
 * Protects a JSON API endpoint. Responds 401 + {success:false} instead
 * of redirecting, and logs the denied access attempt.
 */
function require_login_api(): void
{
    if (!is_logged_in()) {
        global $pdo;
        if (isset($pdo) && $pdo instanceof PDO) {
            log_security_event($pdo, 'access_denied', 'Tentativa de acesso a endpoint sem sessão ativa: ' . ($_SERVER['REQUEST_URI'] ?? ''));
        }
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Não autenticado.']);
        exit;
    }
}

/**
 * Validates credentials against the users table, starts the session on
 * success, and always logs the attempt (success or failure).
 */
function attempt_login(PDO $pdo, string $username, string $password): bool
{
    ensure_session_started();

    $stmt = $pdo->prepare('SELECT id, username, password_hash, nome, cargo FROM users WHERE username = :username AND ativo = 1 LIMIT 1');
    $stmt->execute([':username' => $username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        log_security_event($pdo, 'login_failed', 'Falha de autenticação', $username);
        return false;
    }

    session_regenerate_id(true);
    $_SESSION['user_id']  = $user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['nome']     = $user['nome'];
    $_SESSION['cargo']    = $user['cargo'];

    log_security_event($pdo, 'login_success', 'Login bem-sucedido via painel');

    return true;
}

function do_logout(PDO $pdo): void
{
    ensure_session_started();
    if (is_logged_in()) {
        log_security_event($pdo, 'logout', 'Sessão encerrada pelo usuário');
    }
    $_SESSION = [];
    session_destroy();
}
