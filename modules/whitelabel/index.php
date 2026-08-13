<div class="row g-3">
  <div class="col-lg-4">
    <div class="bn-card card">
      <div class="card-header">Configuração da Marca</div>
      <div class="card-body">
        <div class="mb-3">
          <label class="form-label">Nome da Empresa</label>
          <input type="text" class="form-control" id="wl-brand-name" value="BatNexus">
        </div>
        <div class="mb-3">
          <label class="form-label">Cor Primária</label>
          <input type="color" class="form-control form-control-color w-100" id="wl-color-primary" value="#f5c518">
        </div>
        <div class="mb-3">
          <label class="form-label">Cor Secundária</label>
          <input type="color" class="form-control form-control-color w-100" id="wl-color-secondary" value="#00ff88">
        </div>
        <div class="mb-3">
          <label class="form-label">Cor de Fundo</label>
          <input type="color" class="form-control form-control-color w-100" id="wl-color-bg" value="#0a0a0f">
        </div>
        <button type="button" class="btn btn-bn-gold w-100" id="btn-wl-apply">
          <i class="bi bi-eye me-1"></i>Pré-visualizar
        </button>
        <button type="button" class="btn btn-outline-light w-100 mt-2" id="btn-wl-reset">
          Restaurar padrão BatNexus
        </button>
      </div>
    </div>
  </div>

  <div class="col-lg-8">
    <div class="card" id="wl-preview-card" style="border-radius: 12px; overflow: hidden; border: 1px solid #24242f;">
      <div id="wl-preview-navbar" class="px-3 py-2 d-flex justify-content-between align-items-center">
        <strong id="wl-preview-brand-label">BatNexus</strong>
        <span class="badge bg-secondary">demo@cliente.com</span>
      </div>
      <div id="wl-preview-body" class="p-4">
        <div class="row g-3">
          <div class="col-4">
            <div id="wl-preview-kpi-1" class="p-3 rounded">
              <div class="small text-bn-muted">Faturamento</div>
              <div class="fs-4 fw-bold" id="wl-kpi-value-1">R$ 24.580,00</div>
            </div>
          </div>
          <div class="col-4">
            <div id="wl-preview-kpi-2" class="p-3 rounded">
              <div class="small text-bn-muted">Pedidos</div>
              <div class="fs-4 fw-bold" id="wl-kpi-value-2">312</div>
            </div>
          </div>
          <div class="col-4">
            <div id="wl-preview-kpi-3" class="p-3 rounded">
              <div class="small text-bn-muted">Entregadores</div>
              <div class="fs-4 fw-bold" id="wl-kpi-value-3">8</div>
            </div>
          </div>
        </div>
        <p class="text-bn-muted small mt-3 mb-0">
          Esta é uma simulação estática de como o painel ficaria com a identidade visual de outro cliente
          (white label). Nenhuma alteração aqui afeta o tema real do BatNexus.
        </p>
      </div>
    </div>
  </div>
</div>
