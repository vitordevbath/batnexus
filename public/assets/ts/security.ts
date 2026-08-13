import { apiGet } from './api.js';
import { byId, escapeHtml, formatDateTimeBR, showToast } from './dom.js';
import type { SecurityLog, SecurityLogsData } from './types.js';

const EVENT_LABELS: Record<string, string> = {
    login_success: 'Login bem-sucedido',
    login_failed: 'Falha de login',
    logout: 'Logout',
    crud_create: 'Criação de registro',
    crud_update: 'Atualização de registro',
    crud_delete: 'Remoção de registro',
    access_denied: 'Acesso negado',
};

const EVENT_BADGE_CLASS: Record<string, string> = {
    login_success: 'text-bg-success',
    login_failed: 'text-bg-danger',
    logout: 'text-bg-secondary',
    crud_create: 'text-bg-primary',
    crud_update: 'text-bg-warning',
    crud_delete: 'text-bg-danger',
    access_denied: 'text-bg-dark',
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
    const container = byId<HTMLDivElement>('security-hourly-chart');
    if (!container) {
        return;
    }

    if (hourly.length === 0) {
        container.innerHTML = '<span class="text-bn-muted small">Nenhum dado registrado.</span>';
        return;
    }

    const maxTotal = hourly.reduce((max, item) => Math.max(max, item.total), 0);

    container.innerHTML = hourly
        .map((item) => {
            const heightPercent = maxTotal > 0 ? Math.max(4, Math.round((item.total / maxTotal) * 100)) : 4;
            const hourLabel = item.hour_bucket.slice(-5);
            return `
                <div class="d-flex flex-column align-items-center justify-content-end" style="height: 100%; width: 24px;" title="${escapeHtml(item.hour_bucket)}: ${item.total} eventos">
                    <div style="width: 100%; height: ${heightPercent}%; background-color: #f5c518; border-radius: 3px 3px 0 0;"></div>
                    <span class="text-bn-muted" style="font-size: 0.6rem;">${escapeHtml(hourLabel)}</span>
                </div>`;
        })
        .join('');
}

async function initSecurity(): Promise<void> {
    const data = await fetchSecurityLogs();
    if (data === null) {
        return;
    }

    renderAlertBanner(data);
    renderLogsTable(data.logs);
    renderIpFrequency(data.ip_frequency);
    renderHourlyChart(data.hourly);
}

void initSecurity();
