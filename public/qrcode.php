<?php
/**
 * Displays a QR code for the mobile tracker using QRServer's public API.
 * Through ngrok, HTTP_HOST contains the active *.ngrok-free.app host.
 */
$driverId = filter_input(INPUT_GET, 'driver_id', FILTER_VALIDATE_INT);
if ($driverId === false || $driverId === null || $driverId < 1) {
    $driverId = 1;
}

$forwardedProto = strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
$scheme = $forwardedProto === 'https' || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    ? 'https'
    : 'http';
$host = (string) ($_SERVER['HTTP_HOST'] ?? 'localhost:8090');
$trackerUrl = sprintf('%s://%s/tracker-mobile.php?driver_id=%d', $scheme, $host, $driverId);
$qrImageUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' . rawurlencode($trackerUrl);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QR Code — BatNexus Tracker</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="/assets/css/style.css" rel="stylesheet">
</head>
<body>
  <main class="container py-5 text-center" style="max-width: 560px;">
    <div class="bn-card card">
      <div class="card-body p-4">
        <h1 class="h3 bn-brand mb-2">Bat<span class="bn-brand-dot">Nexus</span></h1>
        <p class="text-bn-muted">Escaneie para abrir o rastreador do entregador #<?= $driverId ?></p>
        <img
          src="<?= htmlspecialchars($qrImageUrl, ENT_QUOTES, 'UTF-8') ?>"
          width="300"
          height="300"
          class="img-fluid bg-white p-2 rounded mb-3"
          alt="QR code para o rastreador móvel"
        >
        <p class="small text-break mb-0">
          <a href="<?= htmlspecialchars($trackerUrl, ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars($trackerUrl, ENT_QUOTES, 'UTF-8') ?></a>
        </p>
      </div>
    </div>
  </main>
</body>
</html>
