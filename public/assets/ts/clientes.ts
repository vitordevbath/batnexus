import { apiDelete, apiGet, apiPost, apiPut } from './api.js';
import { byId, escapeHtml, showToast } from './dom.js';
import { renderSkeletonRows } from './skeleton.js';
import type { Cliente } from './types.js';

const CLIENTES_TABLE_COLUMNS = 6;

let lastLoadedClientes: Cliente[] = [];
let searchDebounceTimer: number | undefined;

async function fetchClientes(search: string): Promise<Cliente[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiGet<Cliente[]>(`/api/clientes.php${query}`);
    if (!res.success) {
        showToast(res.message, 'danger');
    }
    return res.data ?? [];
}

function renderClientesTable(clientes: Cliente[]): void {
    const tbody = byId<HTMLTableSectionElement>('clientes-table-body');
    if (!tbody) {
        return;
    }

    if (clientes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-bn-muted py-4">Nenhum dado registrado.</td></tr>';
        return;
    }

    tbody.innerHTML = clientes
        .map((c) => {
            const cidadeUf = [c.cidade, c.estado].filter((part) => part !== null && part !== '').join('/');
            const contato = [c.email, c.telefone].filter((part) => part !== null && part !== '').join(' · ');

            return `
                <tr>
                    <td>#${c.id}</td>
                    <td>${escapeHtml(c.nome)}</td>
                    <td>${c.documento !== null ? escapeHtml(c.documento) : '<span class="text-bn-muted">—</span>'}</td>
                    <td>${cidadeUf !== '' ? escapeHtml(cidadeUf) : '<span class="text-bn-muted">—</span>'}</td>
                    <td>${contato !== '' ? escapeHtml(contato) : '<span class="text-bn-muted">—</span>'}</td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-light btn-edit-cliente" data-id="${c.id}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-danger btn-delete-cliente" data-id="${c.id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>`;
        })
        .join('');
}

async function loadAndRenderClientes(): Promise<void> {
    const searchInput = byId<HTMLInputElement>('filtro-busca-cliente');
    const search = searchInput ? searchInput.value.trim() : '';

    const tbody = byId<HTMLTableSectionElement>('clientes-table-body');
    if (tbody) {
        renderSkeletonRows(tbody, CLIENTES_TABLE_COLUMNS);
    }

    const clientes = await fetchClientes(search);
    renderClientesTable(clientes);
    lastLoadedClientes = clientes;
}

function resetClienteForm(): void {
    const form = byId<HTMLFormElement>('form-cliente');
    if (form) {
        form.reset();
    }
    const idField = byId<HTMLInputElement>('cliente-id');
    if (idField) {
        idField.value = '';
    }
    const title = byId<HTMLHeadingElement>('clienteModalTitle');
    if (title) {
        title.textContent = 'Novo Cliente';
    }
}

function fillClienteForm(cliente: Cliente): void {
    const fields: Array<[string, string]> = [
        ['cliente-id', String(cliente.id)],
        ['cliente-nome', cliente.nome],
        ['cliente-documento', cliente.documento ?? ''],
        ['cliente-email', cliente.email ?? ''],
        ['cliente-telefone', cliente.telefone ?? ''],
        ['cliente-endereco', cliente.endereco ?? ''],
        ['cliente-cidade', cliente.cidade ?? ''],
        ['cliente-estado', cliente.estado ?? ''],
        ['cliente-segmento', cliente.segmento ?? ''],
    ];

    for (const [id, value] of fields) {
        const field = byId<HTMLInputElement>(id);
        if (field) {
            field.value = value;
        }
    }

    const title = byId<HTMLHeadingElement>('clienteModalTitle');
    if (title) {
        title.textContent = `Editar Cliente #${cliente.id}`;
    }
}

async function handleClienteFormSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    const idField = byId<HTMLInputElement>('cliente-id');
    const nomeField = byId<HTMLInputElement>('cliente-nome');

    if (!nomeField || nomeField.value.trim() === '') {
        return;
    }

    const payload = {
        nome: nomeField.value.trim(),
        documento: byId<HTMLInputElement>('cliente-documento')?.value.trim() ?? '',
        email: byId<HTMLInputElement>('cliente-email')?.value.trim() ?? '',
        telefone: byId<HTMLInputElement>('cliente-telefone')?.value.trim() ?? '',
        endereco: byId<HTMLInputElement>('cliente-endereco')?.value.trim() ?? '',
        cidade: byId<HTMLInputElement>('cliente-cidade')?.value.trim() ?? '',
        estado: byId<HTMLInputElement>('cliente-estado')?.value.trim() ?? '',
        segmento: byId<HTMLInputElement>('cliente-segmento')?.value.trim() ?? '',
    };

    const editingId = idField ? idField.value : '';
    const res = editingId
        ? await apiPut(`/api/clientes.php`, { id: Number(editingId), ...payload })
        : await apiPost<{ id: number }>('/api/clientes.php', payload);

    showToast(res.message, res.success ? 'success' : 'danger');

    if (res.success) {
        resetClienteForm();
        const modalEl = document.getElementById('clienteModal');
        if (modalEl) {
            bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        }
        await loadAndRenderClientes();
    }
}

function handleEditClick(id: number): void {
    const cliente = lastLoadedClientes.find((c) => c.id === id);
    if (!cliente) {
        return;
    }
    fillClienteForm(cliente);
    const modalEl = document.getElementById('clienteModal');
    if (modalEl) {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
}

async function handleDeleteClick(id: number): Promise<void> {
    const confirmed = window.confirm('Remover este cliente?');
    if (!confirmed) {
        return;
    }

    const res = await apiDelete(`/api/clientes.php?id=${id}`);
    showToast(res.message, res.success ? 'success' : 'danger');
    if (res.success) {
        await loadAndRenderClientes();
    }
}

function bindEvents(): void {
    const searchInput = byId<HTMLInputElement>('filtro-busca-cliente');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            window.clearTimeout(searchDebounceTimer);
            searchDebounceTimer = window.setTimeout(() => {
                void loadAndRenderClientes();
            }, 300);
        });
    }

    const novoButton = byId<HTMLButtonElement>('btn-novo-cliente');
    if (novoButton) {
        novoButton.addEventListener('click', resetClienteForm);
    }

    const form = byId<HTMLFormElement>('form-cliente');
    if (form) {
        form.addEventListener('submit', (event) => {
            void handleClienteFormSubmit(event);
        });
    }

    const tbody = byId<HTMLTableSectionElement>('clientes-table-body');
    if (tbody) {
        tbody.addEventListener('click', (event) => {
            const target = event.target;
            if (!(target instanceof Element)) {
                return;
            }

            const editButton = target.closest('.btn-edit-cliente');
            if (editButton instanceof HTMLButtonElement && editButton.dataset.id !== undefined) {
                handleEditClick(Number(editButton.dataset.id));
                return;
            }

            const deleteButton = target.closest('.btn-delete-cliente');
            if (deleteButton instanceof HTMLButtonElement && deleteButton.dataset.id !== undefined) {
                void handleDeleteClick(Number(deleteButton.dataset.id));
            }
        });
    }
}

export async function init(): Promise<void> {
    bindEvents();
    await loadAndRenderClientes();
}
