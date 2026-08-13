<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
  <input type="search" class="form-control w-auto" id="filtro-busca-cliente" placeholder="Buscar por nome ou e-mail...">
  <button type="button" class="btn btn-bn-gold" id="btn-novo-cliente" data-bs-toggle="modal" data-bs-target="#clienteModal">
    <i class="bi bi-plus-lg me-1"></i>Novo Cliente
  </button>
</div>

<div class="bn-card card">
  <div class="table-responsive">
    <table class="table bn-table align-middle mb-0">
      <thead>
        <tr>
          <th>#</th>
          <th>Nome</th>
          <th>Documento</th>
          <th>Cidade/UF</th>
          <th>Contato</th>
          <th class="text-end">Ações</th>
        </tr>
      </thead>
      <tbody id="clientes-table-body">
        <tr><td colspan="6" class="text-center text-bn-muted py-4">Carregando...</td></tr>
      </tbody>
    </table>
  </div>
</div>

<!-- Modal: Novo/Editar Cliente -->
<div class="modal fade" id="clienteModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-lg">
    <div class="modal-content bg-dark">
      <form id="form-cliente">
        <input type="hidden" id="cliente-id" name="id">
        <div class="modal-header border-secondary">
          <h5 class="modal-title" id="clienteModalTitle">Novo Cliente</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-8">
              <label class="form-label">Nome / Razão Social</label>
              <input type="text" class="form-control" id="cliente-nome" name="nome" required>
            </div>
            <div class="col-md-4">
              <label class="form-label">Documento (CNPJ/CPF)</label>
              <input type="text" class="form-control" id="cliente-documento" name="documento">
            </div>
            <div class="col-md-6">
              <label class="form-label">E-mail</label>
              <input type="email" class="form-control" id="cliente-email" name="email">
            </div>
            <div class="col-md-6">
              <label class="form-label">Telefone</label>
              <input type="text" class="form-control" id="cliente-telefone" name="telefone">
            </div>
            <div class="col-12">
              <label class="form-label">Endereço</label>
              <input type="text" class="form-control" id="cliente-endereco" name="endereco">
            </div>
            <div class="col-md-5">
              <label class="form-label">Cidade</label>
              <input type="text" class="form-control" id="cliente-cidade" name="cidade">
            </div>
            <div class="col-md-3">
              <label class="form-label">UF</label>
              <input type="text" maxlength="2" class="form-control text-uppercase" id="cliente-estado" name="estado">
            </div>
            <div class="col-md-4">
              <label class="form-label">Segmento</label>
              <input type="text" class="form-control" id="cliente-segmento" name="segmento" placeholder="varejo, industria...">
            </div>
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
