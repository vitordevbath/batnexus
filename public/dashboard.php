<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';
require_login();

$allowedPages = ['overview', 'pedidos', 'entregadores', 'clientes', 'tracking', 'security', 'whitelabel'];
$page = $_GET['page'] ?? 'overview';
if (!in_array($page, $allowedPages, true)) {
    $page = 'overview';
}

$pageTitles = [
    'overview'     => 'Visão Geral',
    'pedidos'      => 'Pedidos',
    'entregadores' => 'Entregadores',
    'clientes'     => 'Clientes',
    'tracking'     => 'Rastreamento ao Vivo',
    'security'     => 'Central de Segurança',
    'whitelabel'   => 'White Label Preview',
];

$pageTitle  = $pageTitles[$page];
$activePage = $page;

require __DIR__ . '/../templates/header.php';
require __DIR__ . '/../templates/sidebar.php';
?>

<div class="content-area">
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h3 class="mb-0"><?= htmlspecialchars($pageTitle) ?></h3>
  </div>

  <?php require __DIR__ . '/../modules/' . $page . '/index.php'; ?>
</div>

<?php require __DIR__ . '/../templates/footer.php'; ?>
