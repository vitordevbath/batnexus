import { apiGet } from './api.js';
import { byId, escapeHtml, formatCurrencyBRL, showToast } from './dom.js';
import type { Entregador, Pedido, PedidoStatus } from './types.js';

const STATUS_LABELS: Record<PedidoStatus, string> = {
    pendente: 'Pendente',
    em_preparo: 'Em Preparo',
    em_transito: 'Em Trânsito',
    entregue: 'Entregue',
    cancelado: 'Cancelado',
};

interface OverviewMetrics {
    faturamentoTotal: number;
    ticketMedio: number;
    totalPedidos: number;
    entregadoresAtivos: number;
    statusBreakdown: Partial<Record<PedidoStatus, number>>;
    rankingClientes: Array<{ nome: string; total: number }>;
}

async function fetchOverviewData(): Promise<{ pedidos: Pedido[]; entregadores: Entregador[] }> {
    const [pedidosRes, entregadoresRes] = await Promise.all([
        apiGet<Pedido[]>('/api/pedidos.php?limit=100'),
        apiGet<Entregador[]>('/api/entregadores.php'),
    ]);

    if (!pedidosRes.success) {
        showToast(pedidosRes.message, 'danger');
    }
    if (!entregadoresRes.success) {
        showToast(entregadoresRes.message, 'danger');
    }

    return {
        pedidos: pedidosRes.data ?? [],
        entregadores: entregadoresRes.data ?? [],
    };
}

function computeOverviewMetrics(pedidos: Pedido[], entregadores: Entregador[]): OverviewMetrics {
    // .reduce() — financial aggregation
    const faturamentoTotal = pedidos.reduce((sum, p) => sum + Number(p.valor_total), 0);
    const totalPedidos = pedidos.length;
    const ticketMedio = totalPedidos > 0 ? faturamentoTotal / totalPedidos : 0;

    // .filter() — business segmentation by status
    const entregadoresAtivos = entregadores.filter((e) => e.status !== 'offline').length;

    // Ranking algorithm using a Record<string, number> counter object
    const statusBreakdown = pedidos.reduce<Partial<Record<PedidoStatus, number>>>((acc, p) => {
        acc[p.status] = (acc[p.status] ?? 0) + 1;
        return acc;
    }, {});

    const faturamentoPorCliente = pedidos.reduce<Record<string, number>>((acc, p) => {
        acc[p.cliente_nome] = (acc[p.cliente_nome] ?? 0) + Number(p.valor_total);
        return acc;
    }, {});

    // .map() — data transformation into chart-ready array, then ranked
    const rankingClientes = Object.entries(faturamentoPorCliente)
        .map(([nome, total]) => ({ nome, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);

    return { faturamentoTotal, ticketMedio, totalPedidos, entregadoresAtivos, statusBreakdown, rankingClientes };
}

function renderKpis(metrics: OverviewMetrics): void {
    const kpiFaturamento = byId<HTMLDivElement>('kpi-faturamento');
    if (kpiFaturamento) {
        kpiFaturamento.textContent = formatCurrencyBRL(metrics.faturamentoTotal);
    }

    const kpiTicket = byId<HTMLDivElement>('kpi-ticket-medio');
    if (kpiTicket) {
        kpiTicket.textContent = formatCurrencyBRL(metrics.ticketMedio);
    }

    const kpiTotalPedidos = byId<HTMLDivElement>('kpi-total-pedidos');
    if (kpiTotalPedidos) {
        kpiTotalPedidos.textContent = String(metrics.totalPedidos);
    }

    const kpiEntregadores = byId<HTMLDivElement>('kpi-entregadores-ativos');
    if (kpiEntregadores) {
        kpiEntregadores.textContent = String(metrics.entregadoresAtivos);
    }
}

function renderStatusBreakdown(statusBreakdown: Partial<Record<PedidoStatus, number>>): void {
    const list = byId<HTMLUListElement>('status-breakdown-list');
    if (!list) {
        return;
    }

    const entries = Object.entries(statusBreakdown) as Array<[PedidoStatus, number]>;

    if (entries.length === 0) {
        list.innerHTML = '<li class="list-group-item bg-transparent text-bn-muted">Nenhum dado registrado.</li>';
        return;
    }

    list.innerHTML = entries
        .map(
            ([status, total]) => `
                <li class="list-group-item bg-transparent d-flex justify-content-between align-items-center">
                    <span class="badge bn-status-${status}">${STATUS_LABELS[status]}</span>
                    <strong>${total}</strong>
                </li>`
        )
        .join('');
}

function renderRankingClientes(ranking: Array<{ nome: string; total: number }>): void {
    const list = byId<HTMLOListElement>('ranking-clientes-list');
    if (!list) {
        return;
    }

    if (ranking.length === 0) {
        list.innerHTML = '<li class="list-group-item bg-transparent text-bn-muted">Nenhum dado registrado.</li>';
        return;
    }

    list.innerHTML = ranking
        .map(
            (item) => `
                <li class="list-group-item bg-transparent d-flex justify-content-between align-items-center">
                    <span>${escapeHtml(item.nome)}</span>
                    <strong class="bn-kpi-gold">${formatCurrencyBRL(item.total)}</strong>
                </li>`
        )
        .join('');
}

async function initOverview(): Promise<void> {
    const { pedidos, entregadores } = await fetchOverviewData();
    const metrics = computeOverviewMetrics(pedidos, entregadores);

    renderKpis(metrics);
    renderStatusBreakdown(metrics.statusBreakdown);
    renderRankingClientes(metrics.rankingClientes);
}

void initOverview();
