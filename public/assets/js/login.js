import { initParticles } from './particles.js';
import { initCursor } from './cursor.js';
import { byId } from './dom.js';
function init() {
    const canvas = byId('bn-particles-canvas');
    if (canvas) {
        initParticles(canvas);
    }
    initCursor();
}
document.addEventListener('DOMContentLoaded', init);
