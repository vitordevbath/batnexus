import { apiPost } from './api.js';
import { byId } from './dom.js';
let watchId = null;
function updateCoordsDisplay(position) {
    const latEl = byId('bn-lat');
    const lngEl = byId('bn-lng');
    const accuracyEl = byId('bn-accuracy');
    if (latEl)
        latEl.textContent = position.coords.latitude.toFixed(6);
    if (lngEl)
        lngEl.textContent = position.coords.longitude.toFixed(6);
    if (accuracyEl)
        accuracyEl.textContent = position.coords.accuracy.toFixed(1);
}
function showAlert(message, variant) {
    const alertEl = byId('bn-gps-alert');
    if (!alertEl) {
        return;
    }
    alertEl.textContent = message;
    alertEl.className = `alert alert-${variant}`;
    alertEl.classList.remove('d-none');
}
async function sendPosition(driverId, position) {
    const payload = {
        driver_id: driverId,
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
    };
    const res = await apiPost('/api/gps.php', payload);
    if (!res.success) {
        showAlert(res.message, 'danger');
    }
}
function handlePositionUpdate(driverId, position) {
    updateCoordsDisplay(position);
    void sendPosition(driverId, position);
}
function handlePositionError(error) {
    showAlert(`Erro de geolocalização: ${error.message}`, 'danger');
}
function startTracking(driverId) {
    if (!('geolocation' in navigator)) {
        showAlert('Geolocalização não é suportada neste dispositivo.', 'danger');
        return;
    }
    watchId = navigator.geolocation.watchPosition((position) => handlePositionUpdate(driverId, position), handlePositionError, { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 });
    const startButton = byId('bn-start-tracking');
    const stopButton = byId('bn-stop-tracking');
    if (startButton)
        startButton.classList.add('d-none');
    if (stopButton)
        stopButton.classList.remove('d-none');
}
function stopTracking() {
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
    const startButton = byId('bn-start-tracking');
    const stopButton = byId('bn-stop-tracking');
    if (startButton)
        startButton.classList.remove('d-none');
    if (stopButton)
        stopButton.classList.add('d-none');
}
function bindEvents() {
    const startButton = byId('bn-start-tracking');
    if (startButton) {
        startButton.addEventListener('click', () => {
            const driverId = Number(startButton.dataset.driverId);
            if (Number.isNaN(driverId)) {
                return;
            }
            startTracking(driverId);
        });
    }
    const stopButton = byId('bn-stop-tracking');
    if (stopButton) {
        stopButton.addEventListener('click', stopTracking);
    }
}
bindEvents();
