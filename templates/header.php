<?php
/**
 * Expects $pageTitle (string) and $activePage (string) to be set by the
 * including page before this template is required.
 */
$user = current_user();
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= htmlspecialchars($pageTitle ?? 'BatNexus') ?> — BatNexus</title>

  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <link href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" rel="stylesheet">
  <link href="/assets/css/style.css" rel="stylesheet">
</head>
<body>

<nav class="navbar navbar-expand bn-navbar px-3">
  <div class="container-fluid">
    <button class="btn btn-outline-light d-md-none me-2" type="button" data-bs-toggle="offcanvas" data-bs-target="#bnSidebarOffcanvas">
      <i class="bi bi-list"></i>
    </button>

    <a class="navbar-brand bn-brand" href="/dashboard.php">
      Bat<span class="bn-brand-dot">Nexus</span>
    </a>

    <div class="ms-auto d-flex align-items-center gap-3">
      <button type="button" class="btn btn-sm btn-outline-light" id="bn-sound-toggle" aria-label="Ativar sons da interface" title="Sons da interface">
        <i class="bi bi-volume-mute"></i>
      </button>
      <span class="text-bn-muted d-none d-sm-inline">
        <i class="bi bi-person-circle me-1"></i><?= htmlspecialchars($user['nome'] ?? '') ?>
        <span class="badge bg-secondary ms-1"><?= htmlspecialchars($user['cargo'] ?? '') ?></span>
      </span>
      <a href="/api/logout.php" class="btn btn-sm btn-outline-danger">
        <i class="bi bi-box-arrow-right me-1"></i>Sair
      </a>
    </div>
  </div>
</nav>

<div class="container-fluid">
  <div class="row">
