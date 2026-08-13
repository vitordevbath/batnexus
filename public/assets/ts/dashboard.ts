import { apiGet } from './api.js';
import { byId, escapeHtml, formatCurrencyBRL, getCssVar, showToast } from './dom.js';
import { animateCounter } from './counter.js';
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
        animateCounter(kpiFaturamento, metrics.faturamentoTotal, formatCurrencyBRL);
    }

    const kpiTicket = byId<HTMLDivElement>('kpi-ticket-medio');
    if (kpiTicket) {
        animateCounter(kpiTicket, metrics.ticketMedio, formatCurrencyBRL);
    }

    const kpiTotalPedidos = byId<HTMLDivElement>('kpi-total-pedidos');
    if (kpiTotalPedidos) {
        animateCounter(kpiTotalPedidos, metrics.totalPedidos, (value) => String(Math.round(value)));
    }

    const kpiEntregadores = byId<HTMLDivElement>('kpi-entregadores-ativos');
    if (kpiEntregadores) {
        animateCounter(kpiEntregadores, metrics.entregadoresAtivos, (value) => String(Math.round(value)));
    }
}

const STATUS_CHART_COLORS: Record<PedidoStatus, string> = {
    pendente: '#4a4a5a',
    em_preparo: '--bn-blue',
    em_transito: '--bn-gold',
    entregue: '--bn-green',
    cancelado: '--bn-danger',
};

function resolveStatusColor(status: PedidoStatus): string {
    const value = STATUS_CHART_COLORS[status];
    return value.startsWith('--') ? getCssVar(value) : value;
}

function renderStatusBreakdownChart(statusBreakdown: Partial<Record<PedidoStatus, number>>): void {
    const canvas = byId<HTMLCanvasElement>('status-breakdown-chart');
    const emptyState = byId<HTMLParagraphElement>('status-breakdown-empty');
    if (!canvas) {
        return;
    }

    const entries = Object.entries(statusBreakdown) as Array<[PedidoStatus, number]>;

    if (entries.length === 0) {
        canvas.classList.add('d-none');
        if (emptyState) {
            emptyState.classList.remove('d-none');
        }
        return;
    }

    canvas.classList.remove('d-none');
    if (emptyState) {
        emptyState.classList.add('d-none');
    }

    new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: entries.map(([status]) => STATUS_LABELS[status]),
            datasets: [
                {
                    data: entries.map(([, total]) => total),
                    backgroundColor: entries.map(([status]) => resolveStatusColor(status)),
                    borderWidth: 0,
                    hoverOffset: 8,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: getCssVar('--bn-text-muted') },
                },
            },
        },
    });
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

export async function init(): Promise<void> {
    const { pedidos, entregadores } = await fetchOverviewData();
    const metrics = computeOverviewMetrics(pedidos, entregadores);

    renderKpis(metrics);
    renderStatusBreakdownChart(metrics.statusBreakdown);
    renderRankingClientes(metrics.rankingClientes);
}
