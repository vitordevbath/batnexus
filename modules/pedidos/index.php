<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
  <select class="form-select w-auto" id="filtro-status-pedido">
    <option value="">Todos os status</option>
    <option value="pendente">Pendente</option>
    <option value="em_preparo">Em Preparo</option>
    <option value="em_transito">Em Trânsito</option>
    <option value="entregue">Entregue</option>
    <option value="cancelado">Cancelado</option>
  </select>
  <button type="button" class="btn btn-bn-gold" id="btn-novo-pedido" data-bs-toggle="modal" data-bs-target="#pedidoModal">
    <i class="bi bi-plus-lg me-1"></i>Novo Pedido
  </button>
</div>

<div class="bn-card card">
  <div class="table-responsive">
    <table class="table bn-table align-middle mb-0">
      <thead>
        <tr>
          <th>#</th>
          <th>Cliente</th>
          <th>Entregador</th>
          <th>Status</th>
          <th>Valor</th>
          <th>Data</th>
          <th class="text-end">Ações</th>
        </tr>
      </thead>
      <tbody id="pedidos-table-body">
        <tr><td colspan="7" class="text-center text-bn-muted py-4">Carregando...</td></tr>
      </tbody>
    </table>
  </div>
</div>

<!-- Modal: Novo Pedido -->
<div class="modal fade" id="pedidoModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-lg">
    <div class="modal-content bg-dark">
      <form id="form-pedido">
        <div class="modal-header border-secondary">
          <h5 class="modal-title">Novo Pedido</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">Cliente</label>
              <select class="form-select" id="pedido-cliente-id" name="cliente_id" required>
                <option value="">Selecione...</option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label">Entregador (opcional)</label>
              <select class="form-select" id="pedido-entregador-id" name="entregador_id">
                <option value="">Sem entregador definido</option>
              </select>
            </div>
            <div class="col-12">
              <label class="form-label">Endereço de Entrega</label>
              <input type="text" class="form-control" id="pedido-endereco" name="endereco_entrega" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">Latitude do destino (opcional)</label>
              <input type="number" step="any" class="form-control" id="pedido-lat" name="destino_lat">
            </div>
            <div class="col-md-6">
              <label class="form-label">Longitude do destino (opcional)</label>
              <input type="number" step="any" class="form-control" id="pedido-lng" name="destino_lng">
            </div>
            <div class="col-12">
              <label class="form-label">Observações</label>
              <textarea class="form-control" id="pedido-observacoes" name="observacoes" rows="2"></textarea>
            </div>

            <div class="col-12">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label mb-0">Itens do Pedido</label>
                <button type="button" class="btn btn-sm btn-outline-light" id="btn-add-item">
                  <i class="bi bi-plus-lg"></i> Adicionar item
                </button>
              </div>
              <div id="pedido-items-container"></div>
            </div>
          </div>
        </div>
        <div class="modal-footer border-secondary">
          <button type="button" class="btn btn-outline-light" data-bs-dismiss="modal">Cancelar</button>
          <button type="submit" class="btn btn-bn-gold">Salvar Pedido</button>
        </div>
      </form>
    </div>
  </div>
</div>

<!-- Template for a single item row (cloned via TypeScript) -->
<template id="template-pedido-item-row">
  <div class="row g-2 align-items-end mb-2 pedido-item-row">
    <div class="col-6">
      <input type="text" class="form-control form-control-sm item-produto" placeholder="Produto" required>
    </div>
    <div class="col-3">
      <input type="number" min="1" value="1" class="form-control form-control-sm item-quantidade" placeholder="Qtd">
    </div>
    <div class="col-2">
      <input type="number" min="0" step="0.01" class="form-control form-control-sm item-valor" placeholder="Valor R$">
    </div>
    <div class="col-1">
      <button type="button" class="btn btn-sm btn-outline-danger btn-remove-item"><i class="bi bi-trash"></i></button>
    </div>
  </div>
</template>

<div class="toast-container position-fixed bottom-0 end-0 p-3" id="bn-toast-container"></div>
