<?php
/**
 * No-auth mobile GPS sender page. Opened directly on the driver's phone
 * via an ngrok HTTPS link: /tracker-mobile.php?driver_id=X
 *
 * Deliberately does NOT require_login() — the driver is not an admin
 * user and authenticates implicitly by having the unique link.
 */
header('ngrok-skip-browser-warning: true');
require_once __DIR__ . '/../config/db.php';

$driverId = filter_input(INPUT_GET, 'driver_id', FILTER_VALIDATE_INT);

$driver = null;
if ($driverId !== null && $driverId !== false) {
    $stmt = $pdo->prepare('SELECT id, nome, status FROM entregadores WHERE id = :id AND ativo = 1 LIMIT 1');
    $stmt->execute([':id' => $driverId]);
    $driver = $stmt->fetch();
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BatNexus Tracker</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <link href="/assets/css/style.css" rel="stylesheet">
</head>
<body>
  <div class="container py-5" style="max-width: 480px;">
    <div class="text-center mb-4">
      <h3 class="bn-brand mb-0">Bat<span class="bn-brand-dot">Nexus</span></h3>
      <small class="text-bn-muted">Rastreador do Entregador</small>
    </div>

    <?php if ($driver === null): ?>
      <div class="alert alert-danger">
        Link inválido ou entregador não encontrado. Peça um novo link ao painel.
      </div>
    <?php else: ?>
      <div class="bn-card card mb-3">
        <div class="card-body">
          <h5 class="card-title mb-1"><?= htmlspecialchars($driver['nome']) ?></h5>
          <span class="text-bn-muted">Status atual: <span id="bn-driver-status"><?= htmlspecialchars($driver['status']) ?></span></span>
        </div>
      </div>

      <div class="bn-card card mb-3">
        <div class="card-body">
          <p class="mb-1">Latitude: <span id="bn-lat">—</span></p>
          <p class="mb-1">Longitude: <span id="bn-lng">—</span></p>
          <p class="mb-0">Precisão: <span id="bn-accuracy">—</span> m</p>
        </div>
      </div>

      <div id="bn-gps-alert" class="alert d-none" role="alert"></div>

      <button id="bn-start-tracking" type="button" class="btn btn-bn-gold w-100 mb-2" data-driver-id="<?= (int) $driver['id'] ?>">
        <i class="bi bi-broadcast me-1"></i>Iniciar rastreamento
      </button>
      <button id="bn-stop-tracking" type="button" class="btn btn-outline-danger w-100 d-none">
        <i class="bi bi-stop-circle me-1"></i>Parar rastreamento
      </button>
    <?php endif; ?>
  </div>

  <script type="module" src="/assets/js/gps-sender.js"></script>
</body>
</html>
