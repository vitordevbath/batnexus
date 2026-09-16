<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';

log_security_event($pdo, 'honeypot_probe', 'Rota honeypot acessada: ' . ($_SERVER['REQUEST_URI'] ?? ''));

header('Location: /honeypot.php');
exit;
