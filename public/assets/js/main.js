import { initRouter } from './router.js';
import { bindNavbarScrollElevation, bindButtonHoverPhysics, bindRippleEffect } from './motion.js';
import { initCursor } from './cursor.js';
import { initSidebar } from './sidebar.js';
import { isSoundEnabled, toggleSound } from './sound.js';
import { byId } from './dom.js';
function registerGsapPlugins() {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
}
function bootstrapNavbarElevation() {
    const navbar = document.querySelector('.bn-navbar');
    if (navbar) {
        bindNavbarScrollElevation(navbar);
    }
}
function updateSoundToggleIcon(button, enabled) {
    const icon = button.querySelector('i');
    if (icon) {
        icon.className = enabled ? 'bi bi-volume-up' : 'bi bi-volume-mute';
    }
    button.setAttribute('aria-label', enabled ? 'Desativar sons da interface' : 'Ativar sons da interface');
}
function bindSoundToggle() {
    const button = byId('bn-sound-toggle');
    if (!button) {
        return;
    }
    updateSoundToggleIcon(button, isSoundEnabled());
    button.addEventListener('click', () => {
        updateSoundToggleIcon(button, toggleSound());
    });
}
function init() {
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
