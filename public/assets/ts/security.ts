import { apiGet } from './api.js';
import { byId, escapeHtml, formatDateTimeBR, getCssVar, showToast } from './dom.js';
import { renderSkeletonList, renderSkeletonRows } from './skeleton.js';
import type { SecurityLog, SecurityLogsData } from './types.js';

const SECURITY_LOGS_COLUMNS = 5;

const EVENT_LABELS: Record<string, string> = {
    login_success: 'Login bem-sucedido',
    login_failed: 'Falha de login',
    logout: 'Logout',
    crud_create: 'Criação de registro',
    crud_update: 'Atualização de registro',
    crud_delete: 'Remoção de registro',
    access_denied: 'Acesso negado',
    honeypot_probe: 'Rota honeypot acessada',
};

const EVENT_BADGE_CLASS: Record<string, string> = {
    login_success: 'text-bg-success',
    login_failed: 'text-bg-danger',
    logout: 'text-bg-secondary',
    crud_create: 'text-bg-primary',
    crud_update: 'text-bg-warning',
    crud_delete: 'text-bg-danger',
    access_denied: 'text-bg-dark',
    honeypot_probe: 'text-bg-dark',
};

async function fetchSecurityLogs(): Promise<SecurityLogsData | null> {
    const res = await apiGet<SecurityLogsData>('/api/security-logs.php?limit=50');
    if (!res.success) {
        showToast(res.message, 'danger');
        return null;
    }
    return res.data ?? null;
}

function renderAlertBanner(data: SecurityLogsData): void {
    const banner = byId<HTMLDivElement>('security-alert-banner');
    const text = byId<HTMLSpanElement>('security-alert-text');
    if (!banner || !text) {
        return;
    }

    if (data.failed_login_alert) {
        text.textContent = `Alerta: ${data.failed_login_count_last_hour} tentativas de login falharam na última hora.`;
        banner.classList.remove('d-none');
    } else {
        banner.classList.add('d-none');
    }
}

function renderLogsTable(logs: SecurityLog[]): void {
    const tbody = byId<HTMLTableSectionElement>('security-logs-table-body');
    if (!tbody) {
        return;
    }

    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-bn-muted py-4">Nenhum dado registrado.</td></tr>';
        return;
    }

    tbody.innerHTML = logs
        .map((log) => {
            const badgeClass = EVENT_BADGE_CLASS[log.event_type] ?? 'text-bg-secondary';
            const label = EVENT_LABELS[log.event_type] ?? log.event_type;
            const usuario = log.username_tentativa ?? (log.user_id !== null ? `ID ${log.user_id}` : '—');

            return `
                <tr>
                    <td><span class="badge ${badgeClass}">${escapeHtml(label)}</span></td>
                    <td>${escapeHtml(usuario)}</td>
                    <td>${escapeHtml(log.ip_address)}</td>
                    <td>${log.detail !== null ? escapeHtml(log.detail) : '<span class="text-bn-muted">—</span>'}</td>
                    <td>${formatDateTimeBR(log.created_at)}</td>
                </tr>`;
        })
        .join('');
}

function renderIpFrequency(ipFrequency: Array<{ ip_address: string; total: number }>): void {
    const list = byId<HTMLUListElement>('security-ip-list');
    if (!list) {
        return;
    }

    if (ipFrequency.length === 0) {
        list.innerHTML = '<li class="list-group-item bg-transparent text-bn-muted">Nenhum dado registrado.</li>';
        return;
    }

    list.innerHTML = ipFrequency
        .map(
            (item) => `
                <li class="list-group-item bg-transparent d-flex justify-content-between">
                    <span>${escapeHtml(item.ip_address)}</span>
                    <strong>${item.total}</strong>
                </li>`
        )
        .join('');
}

function renderHourlyChart(hourly: Array<{ hour_bucket: string; total: number }>): void {
    const canvas = byId<HTMLCanvasElement>('security-hourly-chart');
    const emptyState = byId<HTMLParagraphElement>('security-hourly-empty');
    if (!canvas) {
        return;
    }

    if (hourly.length === 0) {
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
        type: 'bar',
        data: {
            labels: hourly.map((item) => item.hour_bucket.slice(-5)),
            datasets: [
                {
                    label: 'Eventos',
                    data: hourly.map((item) => item.total),
                    backgroundColor: getCssVar('--bn-gold'),
                    borderRadius: 4,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
            },
            scales: {
                x: {
                    ticks: { color: getCssVar('--bn-text-muted') },
                    grid: { display: false },
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: getCssVar('--bn-text-muted') },
                    grid: { color: getCssVar('--bn-border') },
                },
            },
        },
    });
}

export async function init(): Promise<void> {
    const logsTbody = byId<HTMLTableSectionElement>('security-logs-table-body');
    if (logsTbody) {
        renderSkeletonRows(logsTbody, SECURITY_LOGS_COLUMNS);
    }
    const ipList = byId<HTMLUListElement>('security-ip-list');
    if (ipList) {
        renderSkeletonList(ipList);
    }

    const data = await fetchSecurityLogs();
    if (data === null) {
        return;
    }

    renderAlertBanner(data);
    renderLogsTable(data.logs);
    renderIpFrequency(data.ip_frequency);
    renderHourlyChart(data.hourly);
}
