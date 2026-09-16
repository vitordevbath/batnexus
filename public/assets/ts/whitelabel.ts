import { byId } from './dom.js';
const DEFAULTS = {
    brandName: 'BatNexus',
    primary: '#f5c518',
    secondary: '#00ff88',
    bg: '#0a0a0f',
};
function hexToRgb(hex: string): {
    r: number;
    g: number;
    b: number;
} {
    const normalized = hex.replace('#', '');
    const r = parseInt(normalized.substring(0, 2), 16);
    const g = parseInt(normalized.substring(2, 4), 16);
    const b = parseInt(normalized.substring(4, 6), 16);
    return { r, g, b };
}
function pickReadableTextColor(hex: string): string {
    const { r, g, b } = hexToRgb(hex);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? '#111111' : '#f5f5f5';
}
function applyPreview(): void {
    const brandInput = byId<HTMLInputElement>('wl-brand-name');
    const primaryInput = byId<HTMLInputElement>('wl-color-primary');
    const secondaryInput = byId<HTMLInputElement>('wl-color-secondary');
    const bgInput = byId<HTMLInputElement>('wl-color-bg');
    const brandName = brandInput && brandInput.value.trim() !== '' ? brandInput.value.trim() : DEFAULTS.brandName;
    const primary = primaryInput ? primaryInput.value : DEFAULTS.primary;
    const secondary = secondaryInput ? secondaryInput.value : DEFAULTS.secondary;
    const bg = bgInput ? bgInput.value : DEFAULTS.bg;
    const navbar = byId<HTMLDivElement>('wl-preview-navbar');
    const brandLabel = byId<HTMLElement>('wl-preview-brand-label');
    const body = byId<HTMLDivElement>('wl-preview-body');
    const kpi1 = byId<HTMLDivElement>('wl-preview-kpi-1');
    const kpi2 = byId<HTMLDivElement>('wl-preview-kpi-2');
    const kpi3 = byId<HTMLDivElement>('wl-preview-kpi-3');
    if (navbar) {
        navbar.style.backgroundColor = primary;
        navbar.style.color = pickReadableTextColor(primary);
    }
    if (brandLabel) {
        brandLabel.textContent = brandName;
    }
    if (body) {
        body.style.backgroundColor = bg;
        body.style.color = pickReadableTextColor(bg);
    }
    if (kpi1) {
        kpi1.style.backgroundColor = primary;
        kpi1.style.color = pickReadableTextColor(primary);
    }
    if (kpi2) {
        kpi2.style.backgroundColor = secondary;
        kpi2.style.color = pickReadableTextColor(secondary);
    }
    if (kpi3) {
        kpi3.style.backgroundColor = bg;
        kpi3.style.color = pickReadableTextColor(bg);
        kpi3.style.border = `1px solid ${primary}`;
    }
}
function resetPreview(): void {
    const brandInput = byId<HTMLInputElement>('wl-brand-name');
    const primaryInput = byId<HTMLInputElement>('wl-color-primary');
    const secondaryInput = byId<HTMLInputElement>('wl-color-secondary');
    const bgInput = byId<HTMLInputElement>('wl-color-bg');
    if (brandInput)
        brandInput.value = DEFAULTS.brandName;
    if (primaryInput)
        primaryInput.value = DEFAULTS.primary;
    if (secondaryInput)
        secondaryInput.value = DEFAULTS.secondary;
    if (bgInput)
        bgInput.value = DEFAULTS.bg;
    applyPreview();
}
function bindEvents(): void {
    const applyButton = byId<HTMLButtonElement>('btn-wl-apply');
    if (applyButton) {
        applyButton.addEventListener('click', applyPreview);
    }
    const resetButton = byId<HTMLButtonElement>('btn-wl-reset');
    if (resetButton) {
        resetButton.addEventListener('click', resetPreview);
    }
}
export function init(): void {
    bindEvents();
    applyPreview();
}
