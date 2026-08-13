    </main>
  </div>
</div>

<div class="toast-container position-fixed bottom-0 end-0 p-3" id="bn-toast-container"></div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

<?php
/**
 * Loads only the compiled JS bundle needed for the active module,
 * plus the shared dashboard core script.
 */
$bnPageScripts = [
    'overview'     => 'dashboard.js',
    'pedidos'      => 'pedidos.js',
    'entregadores' => 'entregadores.js',
    'clientes'     => 'clientes.js',
    'tracking'     => 'tracking.js',
    'security'     => 'security.js',
    'whitelabel'   => 'whitelabel.js',
];
$bnScript = $bnPageScripts[$activePage] ?? null;
if ($bnScript !== null): ?>
<script type="module" src="/assets/js/<?= htmlspecialchars($bnScript) ?>"></script>
<?php endif; ?>

</body>
</html>
