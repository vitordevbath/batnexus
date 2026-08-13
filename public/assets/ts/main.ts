import { initRouter } from './router.js';
import { bindNavbarScrollElevation, bindButtonHoverPhysics, bindRippleEffect } from './motion.js';
import { initCursor } from './cursor.js';
import { initSidebar } from './sidebar.js';
import { isSoundEnabled, toggleSound } from './sound.js';
import { byId } from './dom.js';

function registerGsapPlugins(): void {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
}

function bootstrapNavbarElevation(): void {
    const navbar = document.querySelector<HTMLElement>('.bn-navbar');
    if (navbar) {
        bindNavbarScrollElevation(navbar);
    }
}

function updateSoundToggleIcon(button: HTMLButtonElement, enabled: boolean): void {
    const icon = button.querySelector('i');
    if (icon) {
        icon.className = enabled ? 'bi bi-volume-up' : 'bi bi-volume-mute';
    }
    button.setAttribute('aria-label', enabled ? 'Desativar sons da interface' : 'Ativar sons da interface');
}

function bindSoundToggle(): void {
    const button = byId<HTMLButtonElement>('bn-sound-toggle');
    if (!button) {
        return;
    }
    updateSoundToggleIcon(button, isSoundEnabled());
    button.addEventListener('click', () => {
        updateSoundToggleIcon(button, toggleSound());
    });
}

function init(): void {
    registerGsapPlugins();
    bootstrapNavbarElevation();
    bindButtonHoverPhysics();
    bindRippleEffect();
    bindSoundToggle();
    initCursor();
    initSidebar();
    initRouter();
}

document.addEventListener('DOMContentLoaded', init);
