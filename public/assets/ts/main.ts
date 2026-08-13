import { initRouter } from './router.js';
import { bindNavbarScrollElevation } from './motion.js';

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
    initRouter();
}

document.addEventListener('DOMContentLoaded', init);
