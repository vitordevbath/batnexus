import { apiGet } from './api.js';
import { byId, escapeHtml, showToast } from './dom.js';
const POLL_INTERVAL_MS = 3000;
const DEFAULT_CENTER = [-23.5505, -46.6333]; // São Paulo, SP
let map = null;
let routeLine = null;
let currentMarker = null;
let pollTimer;
function ensureMapInitialized() {
    const mapEl = document.getElementById('bn-tracking-map');
    if (!mapEl) {
        return null;
    }
    if (map !== null) {
        return map;
    }
    map = L.map('bn-tracking-map', { center: DEFAULT_CENTER, zoom: 13 }).setView(DEFAULT_CENTER, 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    return map;
}
async function fetchEntregadoresEmRota() {
    const res = await apiGet('/api/entregadores.php?status=em_entrega');
    if (!res.success) {
        showToast(res.message, 'danger');
    }
    return res.data ?? [];
}
function populateEntregadorSelect(entregadores) {
    const select = byId('tracking-entregador-select');
    if (!select) {
        return;
    }
    if (entregadores.length === 0) {
        select.innerHTML = '<option value="">Nenhum entregador em rota no momento</option>';
        return;
    }
    select.innerHTML =
        '<option value="">Selecione um entregador em rota...</option>' +
            entregadores.map((e) => `<option value="${e.id}">${escapeHtml(e.nome)}</option>`).join('');
}
function formatKm(value) {
    return `${value.toFixed(2)} km`;
}
function formatSpeed(value) {
    return `${value.toFixed(1)} km/h`;
}
function formatEta(minutes) {
    if (minutes < 0) {
        return '—';
    }
    return `${minutes} min`;
}
function renderTrackingStats(data) {
    const distPercorrida = byId('stat-distancia-percorrida');
    const distRestante = byId('stat-distancia-restante');
    const velocidade = byId('stat-velocidade');
    const eta = byId('stat-eta');
    const progressBar = byId('tracking-progress-bar');
    const emptyState = byId('tracking-empty-state');
    if (data === null) {
        if (distPercorrida)
            distPercorrida.textContent = '—';
        if (distRestante)
            distRestante.textContent = '—';
        if (velocidade)
            velocidade.textContent = '—';
        if (eta)
            eta.textContent = '—';
        if (progressBar)
            progressBar.style.width = '0%';
        if (emptyState)
            emptyState.classList.remove('d-none');
        return;
    }
    if (emptyState)
        emptyState.classList.add('d-none');
    if (distPercorrida)
        distPercorrida.textContent = formatKm(data.distance_traveled);
    if (distRestante)
        distRestante.textContent = formatKm(data.distance_remaining);
    if (velocidade)
        velocidade.textContent = formatSpeed(data.avg_speed);
    if (eta)
        eta.textContent = formatEta(data.eta_minutes);
    if (progressBar) {
        const total = data.distance_traveled + data.distance_remaining;
        const percent = total > 0 ? Math.min(100, Math.round((data.distance_traveled / total) * 100)) : 0;
        progressBar.style.width = `${percent}%`;
    }
}
function renderMap(data) {
    const currentMap = ensureMapInitialized();
    if (currentMap === null || data.route_points.length === 0) {
        return;
    }
    const latLngs = data.route_points.map((p) => [p.lat, p.lng]);
    const lastPoint = latLngs[latLngs.length - 1];
    if (lastPoint === undefined) {
        return;
    }
    if (routeLine === null) {
        routeLine = L.polyline(latLngs, { color: '#f5c518' }).addTo(currentMap);
    }
    else {
        routeLine.setLatLngs(latLngs);
    }
    if (currentMarker === null) {
        currentMarker = L.marker(lastPoint).addTo(currentMap).bindPopup('Posição atual do entregador');
    }
    else {
        currentMarker.setLatLng(lastPoint);
    }
    currentMap.setView(lastPoint, 14);
}
async function pollTracking(driverId) {
    const res = await apiGet(`/api/tracking.php?driver_id=${driverId}`);
    if (!res.success) {
        showToast(res.message, 'danger');
        return;
    }
    const data = res.data ?? null;
    renderTrackingStats(data);
    if (data !== null) {
        renderMap(data);
    }
}
function stopPolling() {
    if (pollTimer !== undefined) {
        window.clearInterval(pollTimer);
        pollTimer = undefined;
    }
}
function startPolling(driverId) {
    stopPolling();
    void pollTracking(driverId);
    pollTimer = window.setInterval(() => {
        void pollTracking(driverId);
    }, POLL_INTERVAL_MS);
}
function bindEvents() {
    const select = byId('tracking-entregador-select');
    if (select) {
        select.addEventListener('change', () => {
            if (select.value === '') {
                stopPolling();
                renderTrackingStats(null);
                return;
            }
            ensureMapInitialized();
            startPolling(select.value);
        });
    }
}
async function initTracking() {
    bindEvents();
    const entregadores = await fetchEntregadoresEmRota();
    populateEntregadorSelect(entregadores);
}
void initTracking();
