import { apiPost } from './api.js';
import { byId } from './dom.js';
let watchId: number | null = null;
function updateCoordsDisplay(position: GeolocationPosition): void {
    const latEl = byId<HTMLSpanElement>('bn-lat');
    const lngEl = byId<HTMLSpanElement>('bn-lng');
    const accuracyEl = byId<HTMLSpanElement>('bn-accuracy');
    if (latEl)
        latEl.textContent = position.coords.latitude.toFixed(6);
    if (lngEl)
        lngEl.textContent = position.coords.longitude.toFixed(6);
    if (accuracyEl)
        accuracyEl.textContent = position.coords.accuracy.toFixed(1);
}
function showAlert(message: string, variant: 'success' | 'danger'): void {
    const alertEl = byId<HTMLDivElement>('bn-gps-alert');
    if (!alertEl) {
        return;
    }
    alertEl.textContent = message;
    alertEl.className = `alert alert-${variant}`;
    alertEl.classList.remove('d-none');
}
async function sendPosition(driverId: number, position: GeolocationPosition): Promise<void> {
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
function handlePositionUpdate(driverId: number, position: GeolocationPosition): void {
    updateCoordsDisplay(position);
    void sendPosition(driverId, position);
}
function handlePositionError(error: GeolocationPositionError): void {
    showAlert(`Erro de geolocalização: ${error.message}`, 'danger');
}
function startTracking(driverId: number): void {
    if (!('geolocation' in navigator)) {
        showAlert('Geolocalização não é suportada neste dispositivo.', 'danger');
        return;
    }
    watchId = navigator.geolocation.watchPosition((position) => handlePositionUpdate(driverId, position), handlePositionError, { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 });
    const startButton = byId<HTMLButtonElement>('bn-start-tracking');
    const stopButton = byId<HTMLButtonElement>('bn-stop-tracking');
    if (startButton)
        startButton.classList.add('d-none');
    if (stopButton)
        stopButton.classList.remove('d-none');
}
function stopTracking(): void {
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
    const startButton = byId<HTMLButtonElement>('bn-start-tracking');
    const stopButton = byId<HTMLButtonElement>('bn-stop-tracking');
    if (startButton)
        startButton.classList.remove('d-none');
    if (stopButton)
        stopButton.classList.add('d-none');
}
function bindEvents(): void {
    const startButton = byId<HTMLButtonElement>('bn-start-tracking');
    if (startButton) {
        startButton.addEventListener('click', () => {
            const driverId = Number(startButton.dataset.driverId);
            if (Number.isNaN(driverId)) {
                return;
            }
            startTracking(driverId);
        });
    }
    const stopButton = byId<HTMLButtonElement>('bn-stop-tracking');
    if (stopButton) {
        stopButton.addEventListener('click', stopTracking);
    }
}
bindEvents();
