import { TOAST_SPRING } from './animation.config.js';
import { playTone } from './sound.js';
export function byId<T extends HTMLElement>(id: string): T | null {
    return document.getElementById(id) as T | null;
}
export function getCssVar(name: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
export function formatCurrencyBRL(value: number): string {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
export function formatDateTimeBR(isoLike: string | null): string {
    if (isoLike === null) {
        return '—';
    }
    const parsed = new Date(isoLike.replace(' ', 'T'));
    if (Number.isNaN(parsed.getTime())) {
        return '—';
    }
    return parsed.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}
export function escapeHtml(value: string): string {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
}
export function showToast(message: string, variant: 'success' | 'danger' = 'success'): void {
    const container = byId<HTMLDivElement>('bn-toast-container');
    if (!container) {
        return;
    }
    const toastEl = document.createElement('div');
    toastEl.className = `toast show align-items-center text-bg-${variant} border-0 mb-2`;
    toastEl.setAttribute('role', 'alert');
    const flexWrapper = document.createElement('div');
    flexWrapper.className = 'd-flex';
    const body = document.createElement('div');
    body.className = 'toast-body';
    body.textContent = message;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-close btn-close-white me-2 m-auto';
    closeBtn.addEventListener('click', () => toastEl.remove());
    flexWrapper.appendChild(body);
    flexWrapper.appendChild(closeBtn);
    toastEl.appendChild(flexWrapper);
    container.appendChild(toastEl);
    gsap.fromTo(toastEl, { x: TOAST_SPRING.xStart, opacity: 0 }, { x: 0, opacity: 1, duration: TOAST_SPRING.duration, ease: TOAST_SPRING.ease });
    playTone(variant === 'success' ? 'success' : 'error');
    window.setTimeout(() => toastEl.remove(), 4000);
}
