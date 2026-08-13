<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';

do_logout($pdo);

header('Location: /index.php');
exit;
