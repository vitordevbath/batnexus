<div class="row g-3 mb-3">
  <div class="col-md-6">
    <select class="form-select" id="tracking-entregador-select">
      <option value="">Selecione um entregador em rota...</option>
    </select>
  </div>
</div>

<div class="row g-3">
  <div class="col-lg-8">
    <div id="bn-tracking-map"></div>
  </div>
  <div class="col-lg-4">
    <div class="bn-card card mb-3">
      <div class="card-header">Status da Entrega</div>
      <div class="card-body">
        <p class="mb-2">Distância percorrida: <strong id="stat-distancia-percorrida">—</strong></p>
        <p class="mb-2">Distância restante: <strong id="stat-distancia-restante">—</strong></p>
        <p class="mb-2">Velocidade média: <strong id="stat-velocidade">—</strong></p>
        <p class="mb-3">ETA: <strong id="stat-eta">—</strong></p>

        <label class="form-label small text-bn-muted mb-1">Progresso estimado</label>
        <div class="progress" role="progressbar" aria-label="Progresso da entrega" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar bg-warning" id="tracking-progress-bar" style="width: 0%"></div>
        </div>
      </div>
    </div>
    <div class="bn-card card">
      <div class="card-body">
        <span class="text-bn-muted small" id="tracking-empty-state">Nenhum dado de rastreamento disponível para o entregador selecionado.</span>
      </div>
    </div>
  </div>
</div>
