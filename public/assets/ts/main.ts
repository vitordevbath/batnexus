import { initRouter } from './router.js';
import { bindNavbarScrollElevation, bindButtonHoverPhysics, bindRippleEffect } from './motion.js';
import { initCursor } from './cursor.js';

function registerGsapPlugins(): void {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
}

function bootstrapNavbarElevation(): void {
    const navbar = document.querySelector<HTMLElement>('.bn-navbar');
    if (navbar) {
        bindNavbarScrollElevation(navbar);
    }
}

function init(): void {
    registerGsapPlugins();
    bootstrapNavbarElevation();
    bindButtonHoverPhysics();
    bindRippleEffect();
    initCursor();
    initRouter();
}

document.addEventListener('DOMContentLoaded', init);
