<div id="security-alert-banner" class="alert alert-danger d-none" role="alert">
  <i class="bi bi-exclamation-triangle-fill me-2"></i>
  <span id="security-alert-text"></span>
</div>

<div class="row g-3 mb-3">
  <div class="col-lg-8">
    <div class="bn-card card h-100">
      <div class="card-header d-flex justify-content-between align-items-center">
        <span>Eventos por Hora (últimas 24h)</span>
      </div>
      <div class="card-body">
        <div class="bn-chart-wrap">
          <canvas id="security-hourly-chart"></canvas>
          <p class="text-bn-muted small mb-0 d-none" id="security-hourly-empty">Nenhum dado registrado.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="col-lg-4">
    <div class="bn-card card h-100">
      <div class="card-header">IPs mais Frequentes</div>
      <div class="card-body">
        <ul class="list-group list-group-flush" id="security-ip-list">
          <li class="list-group-item bg-transparent text-bn-muted">Carregando...</li>
        </ul>
      </div>
    </div>
  </div>
</div>

<div class="bn-card card">
  <div class="card-header">Log de Eventos Recentes</div>
  <div class="table-responsive">
    <table class="table bn-table align-middle mb-0">
      <thead>
        <tr>
          <th>Evento</th>
          <th>Usuário</th>
          <th>IP</th>
          <th>Detalhe</th>
          <th>Data/Hora</th>
        </tr>
      </thead>
      <tbody id="security-logs-table-body">
        <tr><td colspan="5" class="text-center text-bn-muted py-4">Carregando...</td></tr>
      </tbody>
    </table>
  </div>
</div>
