<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';

ensure_session_started();

if (is_logged_in()) {
    header('Location: /dashboard.php');
    exit;
}

$errorMessage = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = (string) ($_POST['password'] ?? '');

    if ($username === '' || $password === '') {
        $errorMessage = 'Informe usuário e senha.';
    } elseif (attempt_login($pdo, $username, $password)) {
        header('Location: /dashboard.php');
        exit;
    } else {
        $errorMessage = 'Usuário ou senha inválidos.';
    }
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login — BatNexus</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <link href="/assets/css/style.css" rel="stylesheet">
</head>
<body>
  <div class="bn-login-wrapper">
    <canvas id="bn-particles-canvas" class="bn-particles-canvas"></canvas>
    <div class="bn-login-card">
      <div class="text-center mb-4">
        <h2 class="bn-brand mb-0">Bat<span class="bn-brand-dot">Nexus</span></h2>
        <small class="text-bn-muted">Painel operacional</small>
      </div>

      <?php if ($errorMessage !== null): ?>
        <div class="alert alert-danger py-2" role="alert">
          <?= htmlspecialchars($errorMessage) ?>
        </div>
      <?php endif; ?>

      <form method="POST" action="/index.php" novalidate>
        <div class="mb-3">
          <label for="username" class="form-label">Usuário</label>
          <input type="text" class="form-control" id="username" name="username" required autofocus>
        </div>
        <div class="mb-4">
          <label for="password" class="form-label">Senha</label>
          <input type="password" class="form-control" id="password" name="password" required>
        </div>
        <button type="submit" class="btn btn-bn-gold w-100">Entrar</button>
      </form>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script type="module" src="/assets/js/login.js"></script>
</body>
</html>
