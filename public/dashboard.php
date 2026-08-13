<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/auth.php';

// SPA navigation (router.ts) requests this same URL with &spa=1 and a
// fetch() call instead of a full page load, and expects the standard
// {success, message, data} envelope instead of an unauthenticated
// redirect — so it can hard-fallback to a real navigation itself.
$isSpaRequest = ($_GET['spa'] ?? '') === '1';

if ($isSpaRequest) {
    require_login_api();
} else {
    require_login();
}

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

ob_start();
require __DIR__ . '/../modules/' . $page . '/index.php';
$moduleHtml = ob_get_clean();

if ($isSpaRequest) {
    header('Content-Type: application/json');
    echo json_encode([
        'success' => true,
        'message' => '',
        'data'    => [
            'page'  => $page,
            'title' => $pageTitle,
            'html'  => $moduleHtml,
        ],
    ]);
    exit;
}

require __DIR__ . '/../templates/header.php';
require __DIR__ . '/../templates/sidebar.php';
?>

<div class="content-area" id="bn-main-content" data-bn-page="<?= htmlspecialchars($activePage) ?>">
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h3 class="mb-0"><?= htmlspecialchars($pageTitle) ?></h3>
  </div>

  <?= $moduleHtml ?>
</div>

<?php require __DIR__ . '/../templates/footer.php'; ?>
