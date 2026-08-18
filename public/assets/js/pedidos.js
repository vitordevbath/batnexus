import { apiDelete, apiGet, apiPost, apiPut } from './api.js';
import { byId, escapeHtml, formatCurrencyBRL, formatDateTimeBR, showToast } from './dom.js';
import { renderSkeletonRows } from './skeleton.js';
const PEDIDOS_TABLE_COLUMNS = 7;
const STATUS_LABELS = {
    pendente: 'Pendente',
    em_preparo: 'Em Preparo',
    em_transito: 'Em Trânsito',
    entregue: 'Entregue',
    cancelado: 'Cancelado',
};
const STATUS_OPTIONS = Object.keys(STATUS_LABELS);
let cachedClientes = [];
let cachedEntregadores = [];
async function fetchClientesEntregadores() {
    const [clientesRes, entregadoresRes] = await Promise.all([
        apiGet('/api/clientes.php'),
        apiGet('/api/entregadores.php'),
    ]);
    cachedClientes = clientesRes.data ?? [];
    cachedEntregadores = entregadoresRes.data ?? [];
}
function populateSelects() {
    const clienteSelect = byId('pedido-cliente-id');
    if (clienteSelect) {
        clienteSelect.innerHTML =
            '<option value="">Selecione...</option>' +
                cachedClientes.map((c) => `<option value="${c.id}">${escapeHtml(c.nome)}</option>`).join('');
    }
    const entregadorSelect = byId('pedido-entregador-id');
    if (entregadorSelect) {
        entregadorSelect.innerHTML =
            '<option value="">Sem entregador definido</option>' +
                cachedEntregadores.map((e) => `<option value="${e.id}">${escapeHtml(e.nome)}</option>`).join('');
    }
}
async function fetchPedidos(status) {
    const query = status ? `?status=${encodeURIComponent(status)}&limit=100` : '?limit=100';
    const res = await apiGet(`/api/pedidos.php${query}`);
    if (!res.success) {
        showToast(res.message, 'danger');
    }
    return res.data ?? [];
}
function statusOptionsHtml(current) {
    return STATUS_OPTIONS.map((status) => `<option value="${status}" ${status === current ? 'selected' : ''}>${STATUS_LABELS[status]}</option>`).join('');
}
function renderPedidosTable(pedidos) {
    const tbody = byId('pedidos-table-body');
    if (!tbody) {
        return;
    }
    if (pedidos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-bn-muted py-4">Nenhum dado registrado.</td></tr>';
        return;
    }
    tbody.innerHTML = pedidos
        .map((p) => `
                <tr>
                    <td>#${p.pedido_id}</td>
                    <td>${escapeHtml(p.cliente_nome)}</td>
                    <td>${p.entregador_nome !== null ? escapeHtml(p.entregador_nome) : '<span class="text-bn-muted">—</span>'}</td>
                    <td>
                        <select class="form-select form-select-sm bn-status-select" data-pedido-id="${p.pedido_id}">
                            ${statusOptionsHtml(p.status)}
                        </select>
                    </td>
                    <td>${formatCurrencyBRL(Number(p.valor_total))}</td>
                    <td>${formatDateTimeBR(p.data_pedido)}</td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-danger btn-delete-pedido" data-pedido-id="${p.pedido_id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>`)
        .join('');
}
async function loadAndRenderPedidos() {
    const filterSelect = byId('filtro-status-pedido');
    const status = filterSelect ? filterSelect.value : '';
    const tbody = byId('pedidos-table-body');
    if (tbody) {
        renderSkeletonRows(tbody, PEDIDOS_TABLE_COLUMNS);
    }
    const pedidos = await fetchPedidos(status);
    renderPedidosTable(pedidos);
}
function addItemRow() {
    const template = document.getElementById('template-pedido-item-row');
    const container = byId('pedido-items-container');
    if (!(template instanceof HTMLTemplateElement) || !container) {
        return;
    }
    container.appendChild(template.content.cloneNode(true));
}
function collectItems() {
    const rows = document.querySelectorAll('.pedido-item-row');
    const items = [];
    rows.forEach((row) => {
        const produtoInput = row.querySelector('.item-produto');
        const quantidadeInput = row.querySelector('.item-quantidade');
        const valorInput = row.querySelector('.item-valor');
        const produto = produtoInput ? produtoInput.value.trim() : '';
        if (produto === '') {
            return;
        }
        items.push({
            produto,
            quantidade: quantidadeInput ? Math.max(1, Number(quantidadeInput.value) || 1) : 1,
            valor_unitario: valorInput ? Math.max(0, Number(valorInput.value) || 0) : 0,
        });
    });
    return items;
}
function resetPedidoForm() {
    const form = byId('form-pedido');
    if (form) {
        form.reset();
    }
    const container = byId('pedido-items-container');
    if (container) {
        container.innerHTML = '';
    }
}
async function handlePedidoFormSubmit(event) {
    event.preventDefault();
    const clienteSelect = byId('pedido-cliente-id');
    const entregadorSelect = byId('pedido-entregador-id');
    const enderecoInput = byId('pedido-endereco');
    const latInput = byId('pedido-lat');
    const lngInput = byId('pedido-lng');
    const observacoesInput = byId('pedido-observacoes');
    if (!clienteSelect || !enderecoInput) {
        return;
    }
    const payload = {
        cliente_id: clienteSelect.value,
        entregador_id: entregadorSelect ? entregadorSelect.value : '',
        endereco_entrega: enderecoInput.value.trim(),
        destino_lat: latInput ? latInput.value : '',
        destino_lng: lngInput ? lngInput.value : '',
        observacoes: observacoesInput ? observacoesInput.value.trim() : '',
        items: collectItems(),
    };
    const res = await apiPost('/api/pedidos.php', payload);
    showToast(res.message, res.success ? 'success' : 'danger');
    if (res.success) {
        resetPedidoForm();
        const modalEl = document.getElementById('pedidoModal');
        if (modalEl) {
            bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        }
        await loadAndRenderPedidos();
    }
}
async function handleStatusChange(event) {
    const select = event.target;
    if (!(select instanceof HTMLSelectElement) || !select.classList.contains('bn-status-select')) {
        return;
    }
    const pedidoId = select.dataset.pedidoId;
    if (pedidoId === undefined) {
        return;
    }
    const res = await apiPut(`/api/pedidos.php`, { id: Number(pedidoId), status: select.value });
    showToast(res.message, res.success ? 'success' : 'danger');
}
async function handleDeleteClick(event) {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }
    const button = target.closest('.btn-delete-pedido');
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    const pedidoId = button.dataset.pedidoId;
    if (pedidoId === undefined) {
        return;
    }
    const confirmed = window.confirm('Remover este pedido?');
    if (!confirmed) {
        return;
    }
    const res = await apiDelete(`/api/pedidos.php?id=${pedidoId}`);
    showToast(res.message, res.success ? 'success' : 'danger');
    if (res.success) {
        await loadAndRenderPedidos();
    }
}
function bindEvents() {
    const filterSelect = byId('filtro-status-pedido');
    if (filterSelect) {
        filterSelect.addEventListener('change', () => {
            void loadAndRenderPedidos();
        });
    }
    const addItemButton = byId('btn-add-item');
    if (addItemButton) {
        addItemButton.addEventListener('click', addItemRow);
    }
    const itemsContainer = byId('pedido-items-container');
    if (itemsContainer) {
        itemsContainer.addEventListener('click', (event) => {
            const target = event.target;
            if (target instanceof Element && target.closest('.btn-remove-item')) {
                const row = target.closest('.pedido-item-row');
                if (row) {
                    row.remove();
                }
            }
        });
    }
    const form = byId('form-pedido');
    if (form) {
        form.addEventListener('submit', (event) => {
            void handlePedidoFormSubmit(event);
        });
    }
    const tbody = byId('pedidos-table-body');
    if (tbody) {
        tbody.addEventListener('change', (event) => {
            void handleStatusChange(event);
        });
        tbody.addEventListener('click', (event) => {
            void handleDeleteClick(event);
        });
    }
}
export async function init() {
    bindEvents();
    await fetchClientesEntregadores();
    populateSelects();
    await loadAndRenderPedidos();
}
