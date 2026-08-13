import { initParticles } from './particles.js';
import { initCursor } from './cursor.js';
import { byId } from './dom.js';

function init(): void {
    const canvas = byId<HTMLCanvasElement>('bn-particles-canvas');
    if (canvas) {
        initParticles(canvas);
    }
    initCursor();
}

document.addEventListener('DOMContentLoaded', init);
