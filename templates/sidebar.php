<?php
/**
 * Expects $activePage (string) to be set by the including page.
 * Nav items are defined once and rendered both in the static desktop
 * sidebar and in the mobile Offcanvas, so adding a module only
 * requires touching this array.
 */
$bnNavItems = [
    'overview'     => ['bi-speedometer2',    'Visão Geral'],
    'pedidos'      => ['bi-box-seam',        'Pedidos'],
    'entregadores' => ['bi-bicycle',         'Entregadores'],
    'clientes'     => ['bi-people',          'Clientes'],
    'tracking'     => ['bi-geo-alt',         'Rastreamento'],
    'security'     => ['bi-shield-lock',     'Segurança'],
    'whitelabel'   => ['bi-palette',         'White Label'],
];

$renderBnNav = function () use ($bnNavItems, $activePage): void {
    foreach ($bnNavItems as $pageKey => [$icon, $label]) {
        $isActive = ($activePage === $pageKey) ? 'active' : '';
        $href = $pageKey === 'overview' ? '/dashboard.php' : "/dashboard.php?page={$pageKey}";
        echo '<li class="nav-item">';
        echo "<a class=\"nav-link bn-nav-link {$isActive}\" href=\"" . htmlspecialchars($href) . "\" data-page=\"" . htmlspecialchars($pageKey) . "\">";
        echo "<i class=\"bi {$icon}\"></i><span class=\"bn-nav-label\">" . htmlspecialchars($label) . '</span>';
        echo '</a></li>';
    }
};
?>

<!-- Desktop sidebar -->
<aside class="col-md-3 col-lg-2 d-none d-md-flex flex-column bn-sidebar p-3" id="bn-sidebar-aside">
  <ul class="nav flex-column position-relative" id="bn-sidebar-nav">
    <span class="bn-nav-indicator" id="bn-nav-indicator"></span>
    <?php $renderBnNav(); ?>
  </ul>
  <button
    type="button"
    class="btn btn-sm btn-outline-light bn-sidebar-collapse-toggle mt-auto"
    id="bn-sidebar-collapse-toggle"
    aria-label="Recolher menu"
  >
    <i class="bi bi-chevron-left"></i>
  </button>
</aside>

<!-- Mobile offcanvas sidebar (Bootstrap 5 component) -->
<div class="offcanvas offcanvas-start bn-sidebar" tabindex="-1" id="bnSidebarOffcanvas">
  <div class="offcanvas-header border-bottom border-secondary">
    <span class="bn-brand">Bat<span class="bn-brand-dot">Nexus</span></span>
    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
  </div>
  <div class="offcanvas-body">
    <ul class="nav flex-column">
      <?php $renderBnNav(); ?>
    </ul>
  </div>
</div>

<main class="col-md-9 col-lg-10 ms-sm-auto bn-main-col">
