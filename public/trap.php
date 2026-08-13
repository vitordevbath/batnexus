<?php
/**
 * Honeypot catcher. Reached only via the fake-route redirects in
 * .htaccess (/wp-admin, /.env, /phpmyadmin, ...) — no legitimate user
 * ever lands here. No auth check: it's a public trap by design.
 *
 * Reuses the existing log_security_event() from config/auth.php
 * rather than inserting directly, so IP capture and the rest of the
 * security_logs write path stay identical to every other event type.
 */
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';

log_security_event($pdo, 'honeypot_probe', 'Rota honeypot acessada: ' . ($_SERVER['REQUEST_URI'] ?? ''));

header('Location: /honeypot.php');
exit;
