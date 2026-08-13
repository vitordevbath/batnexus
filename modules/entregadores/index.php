<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
  <select class="form-select w-auto" id="filtro-status-entregador">
    <option value="">Todos os status</option>
    <option value="disponivel">Disponível</option>
    <option value="em_entrega">Em Entrega</option>
    <option value="offline">Offline</option>
  </select>
  <button type="button" class="btn btn-bn-gold" id="btn-novo-entregador" data-bs-toggle="modal" data-bs-target="#entregadorModal">
    <i class="bi bi-plus-lg me-1"></i>Novo Entregador
  </button>
</div>

<div class="bn-card card">
  <div class="table-responsive">
    <table class="table bn-table align-middle mb-0">
      <thead>
        <tr>
          <th>#</th>
          <th>Nome</th>
          <th>Veículo</th>
          <th>Telefone</th>
          <th>Status</th>
          <th class="text-end">Ações</th>
        </tr>
      </thead>
      <tbody id="entregadores-table-body">
        <tr><td colspan="6" class="text-center text-bn-muted py-4">Carregando...</td></tr>
      </tbody>
    </table>
  </div>
</div>

<!-- Modal: Novo/Editar Entregador -->
<div class="modal fade" id="entregadorModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content bg-dark">
      <form id="form-entregador">
        <input type="hidden" id="entregador-id" name="id">
        <div class="modal-header border-secondary">
          <h5 class="modal-title" id="entregadorModalTitle">Novo Entregador</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <div class="mb-3">
            <label class="form-label">Nome</label>
            <input type="text" class="form-control" id="entregador-nome" name="nome" required>
          </div>
          <div class="mb-3">
            <label class="form-label">CPF</label>
            <input type="text" class="form-control" id="entregador-cpf" name="cpf">
          </div>
          <div class="mb-3">
            <label class="form-label">Telefone</label>
            <input type="text" class="form-control" id="entregador-telefone" name="telefone">
          </div>
          <div class="row g-3">
            <div class="col-6">
              <label class="form-label">Veículo</label>
              <input type="text" class="form-control" id="entregador-veiculo" name="veiculo" placeholder="moto, carro, bike">
            </div>
            <div class="col-6">
              <label class="form-label">Placa</label>
              <input type="text" class="form-control" id="entregador-placa" name="placa">
            </div>
          </div>
          <div class="mb-3 mt-3">
            <label class="form-label">Status</label>
            <select class="form-select" id="entregador-status" name="status">
              <option value="disponivel">Disponível</option>
              <option value="em_entrega">Em Entrega</option>
              <option value="offline" selected>Offline</option>
            </select>
          </div>
        </div>
        <div class="modal-footer border-secondary">
          <button type="button" class="btn btn-outline-light" data-bs-dismiss="modal">Cancelar</button>
          <button type="submit" class="btn btn-bn-gold">Salvar</button>
        </div>
      </form>
    </div>
  </div>
</div>

<div class="toast-container position-fixed bottom-0 end-0 p-3" id="bn-toast-container"></div>
