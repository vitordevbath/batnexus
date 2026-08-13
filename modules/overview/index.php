<div class="row g-3 mb-4" id="bn-kpi-row">
  <div class="col-6 col-lg-3">
    <div class="bn-card card h-100">
      <div class="card-body">
        <div class="text-bn-muted small mb-1">Faturamento Total</div>
        <div class="bn-kpi-value bn-kpi-gold" id="kpi-faturamento">—</div>
      </div>
    </div>
  </div>
  <div class="col-6 col-lg-3">
    <div class="bn-card card h-100">
      <div class="card-body">
        <div class="text-bn-muted small mb-1">Ticket Médio</div>
        <div class="bn-kpi-value bn-kpi-blue" id="kpi-ticket-medio">—</div>
      </div>
    </div>
  </div>
  <div class="col-6 col-lg-3">
    <div class="bn-card card h-100">
      <div class="card-body">
        <div class="text-bn-muted small mb-1">Total de Pedidos</div>
        <div class="bn-kpi-value bn-kpi-green" id="kpi-total-pedidos">—</div>
      </div>
    </div>
  </div>
  <div class="col-6 col-lg-3">
    <div class="bn-card card h-100">
      <div class="card-body">
        <div class="text-bn-muted small mb-1">Entregadores Ativos</div>
        <div class="bn-kpi-value bn-kpi-gold" id="kpi-entregadores-ativos">—</div>
      </div>
    </div>
  </div>
</div>

<div class="row g-3">
  <div class="col-lg-6">
    <div class="bn-card card h-100">
      <div class="card-header">Pedidos por Status</div>
      <div class="card-body">
        <div class="bn-chart-wrap">
          <canvas id="status-breakdown-chart"></canvas>
          <p class="text-bn-muted small mb-0 d-none" id="status-breakdown-empty">Nenhum dado registrado.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="col-lg-6">
    <div class="bn-card card h-100">
      <div class="card-header">Ranking de Clientes por Faturamento</div>
      <div class="card-body">
        <ol class="list-group list-group-numbered list-group-flush" id="ranking-clientes-list">
          <li class="list-group-item bg-transparent text-bn-muted">Carregando...</li>
        </ol>
      </div>
    </div>
  </div>
</div>
