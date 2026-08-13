import { apiDelete, apiGet, apiPost, apiPut } from './api.js';
import { byId, escapeHtml, showToast } from './dom.js';
import { renderSkeletonRows } from './skeleton.js';
import type { Entregador, EntregadorStatus } from './types.js';

const ENTREGADORES_TABLE_COLUMNS = 6;

const STATUS_LABELS: Record<EntregadorStatus, string> = {
    disponivel: 'Disponível',
    em_entrega: 'Em Entrega',
    offline: 'Offline',
};

// Only "live" states pulse — offline is intentionally static.
const STATUS_DOT_CLASS: Record<EntregadorStatus, string> = {
    disponivel: 'bn-status-dot bn-status-dot--pulse-green',
    em_entrega: 'bn-status-dot bn-status-dot--pulse-blue',
    offline: 'bn-status-dot bn-status-dot--static',
};

let lastLoadedEntregadores: Entregador[] = [];

async function fetchEntregadores(status: string): Promise<Entregador[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await apiGet<Entregador[]>(`/api/entregadores.php${query}`);
    if (!res.success) {
        showToast(res.message, 'danger');
    }
    return res.data ?? [];
}

function renderEntregadoresTable(entregadores: Entregador[]): void {
    const tbody = byId<HTMLTableSectionElement>('entregadores-table-body');
    if (!tbody) {
        return;
    }

    if (entregadores.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-bn-muted py-4">Nenhum dado registrado.</td></tr>';
        return;
    }

    tbody.innerHTML = entregadores
        .map(
            (e) => `
                <tr>
                    <td>#${e.id}</td>
                    <td>${escapeHtml(e.nome)}</td>
                    <td>${e.veiculo !== null ? escapeHtml(e.veiculo) : '<span class="text-bn-muted">—</span>'}</td>
                    <td>${e.telefone !== null ? escapeHtml(e.telefone) : '<span class="text-bn-muted">—</span>'}</td>
                    <td><span class="${STATUS_DOT_CLASS[e.status]}"></span><span class="badge bg-secondary">${STATUS_LABELS[e.status]}</span></td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-light btn-edit-entregador" data-id="${e.id}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-danger btn-delete-entregador" data-id="${e.id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>`
        )
        .join('');
}

async function loadAndRenderEntregadores(): Promise<void> {
    const filterSelect = byId<HTMLSelectElement>('filtro-status-entregador');
    const status = filterSelect ? filterSelect.value : '';

    const tbody = byId<HTMLTableSectionElement>('entregadores-table-body');
    if (tbody) {
        renderSkeletonRows(tbody, ENTREGADORES_TABLE_COLUMNS);
    }

    const entregadores = await fetchEntregadores(status);
    renderEntregadoresTable(entregadores);
    lastLoadedEntregadores = entregadores;
}

function resetEntregadorForm(): void {
    const form = byId<HTMLFormElement>('form-entregador');
    if (form) {
        form.reset();
    }
    const idField = byId<HTMLInputElement>('entregador-id');
    if (idField) {
        idField.value = '';
    }
    const title = byId<HTMLHeadingElement>('entregadorModalTitle');
    if (title) {
        title.textContent = 'Novo Entregador';
    }
}

function fillEntregadorForm(entregador: Entregador): void {
    const idField = byId<HTMLInputElement>('entregador-id');
    const nomeField = byId<HTMLInputElement>('entregador-nome');
    const cpfField = byId<HTMLInputElement>('entregador-cpf');
    const telefoneField = byId<HTMLInputElement>('entregador-telefone');
    const veiculoField = byId<HTMLInputElement>('entregador-veiculo');
    const placaField = byId<HTMLInputElement>('entregador-placa');
    const statusField = byId<HTMLSelectElement>('entregador-status');
    const title = byId<HTMLHeadingElement>('entregadorModalTitle');

    if (idField) idField.value = String(entregador.id);
    if (nomeField) nomeField.value = entregador.nome;
    if (cpfField) cpfField.value = entregador.cpf ?? '';
    if (telefoneField) telefoneField.value = entregador.telefone ?? '';
    if (veiculoField) veiculoField.value = entregador.veiculo ?? '';
    if (placaField) placaField.value = entregador.placa ?? '';
    if (statusField) statusField.value = entregador.status;
    if (title) title.textContent = `Editar Entregador #${entregador.id}`;
}

async function handleEntregadorFormSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    const idField = byId<HTMLInputElement>('entregador-id');
    const nomeField = byId<HTMLInputElement>('entregador-nome');
    const cpfField = byId<HTMLInputElement>('entregador-cpf');
    const telefoneField = byId<HTMLInputElement>('entregador-telefone');
    const veiculoField = byId<HTMLInputElement>('entregador-veiculo');
    const placaField = byId<HTMLInputElement>('entregador-placa');
    const statusField = byId<HTMLSelectElement>('entregador-status');

    if (!nomeField) {
        return;
    }

    const payload = {
        nome: nomeField.value.trim(),
        cpf: cpfField ? cpfField.value.trim() : '',
        telefone: telefoneField ? telefoneField.value.trim() : '',
        veiculo: veiculoField ? veiculoField.value.trim() : '',
        placa: placaField ? placaField.value.trim() : '',
        status: statusField ? statusField.value : 'offline',
    };

    const editingId = idField ? idField.value : '';
    const res = editingId
        ? await apiPut(`/api/entregadores.php`, { id: Number(editingId), ...payload })
        : await apiPost<{ id: number }>('/api/entregadores.php', payload);

    showToast(res.message, res.success ? 'success' : 'danger');

    if (res.success) {
        resetEntregadorForm();
        const modalEl = document.getElementById('entregadorModal');
        if (modalEl) {
            bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        }
        await loadAndRenderEntregadores();
    }
}

function handleEditClick(id: number): void {
    const entregador = lastLoadedEntregadores.find((e) => e.id === id);
    if (!entregador) {
        return;
    }
    fillEntregadorForm(entregador);
    const modalEl = document.getElementById('entregadorModal');
    if (modalEl) {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
}

async function handleDeleteClick(id: number): Promise<void> {
    const confirmed = window.confirm('Remover este entregador?');
    if (!confirmed) {
        return;
    }

    const res = await apiDelete(`/api/entregadores.php?id=${id}`);
    showToast(res.message, res.success ? 'success' : 'danger');
    if (res.success) {
        await loadAndRenderEntregadores();
    }
}

function bindEvents(): void {
    const filterSelect = byId<HTMLSelectElement>('filtro-status-entregador');
    if (filterSelect) {
        filterSelect.addEventListener('change', () => {
            void loadAndRenderEntregadores();
        });
    }

    const novoButton = byId<HTMLButtonElement>('btn-novo-entregador');
    if (novoButton) {
        novoButton.addEventListener('click', resetEntregadorForm);
    }

    const form = byId<HTMLFormElement>('form-entregador');
    if (form) {
        form.addEventListener('submit', (event) => {
            void handleEntregadorFormSubmit(event);
        });
    }

    const tbody = byId<HTMLTableSectionElement>('entregadores-table-body');
    if (tbody) {
        tbody.addEventListener('click', (event) => {
            const target = event.target;
            if (!(target instanceof Element)) {
                return;
            }

            const editButton = target.closest('.btn-edit-entregador');
            if (editButton instanceof HTMLButtonElement && editButton.dataset.id !== undefined) {
                handleEditClick(Number(editButton.dataset.id));
                return;
            }

            const deleteButton = target.closest('.btn-delete-entregador');
            if (deleteButton instanceof HTMLButtonElement && deleteButton.dataset.id !== undefined) {
                void handleDeleteClick(Number(deleteButton.dataset.id));
            }
        });
    }
}

export async function init(): Promise<void> {
    bindEvents();
    await loadAndRenderEntregadores();
}
