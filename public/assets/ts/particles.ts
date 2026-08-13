import { PARTICLES } from './animation.config.js';
import { getCssVar } from './dom.js';

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
}

/**
 * Ambient drifting-dot background for the login page. Plain canvas +
 * requestAnimationFrame, no library — skipped entirely under
 * prefers-reduced-motion.
 */
export function initParticles(canvas: HTMLCanvasElement): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const ctx = canvas.getContext('2d');
    if (ctx === null) {
        return;
    }

    const color = getCssVar(PARTICLES.colorVar) || '#f5c518';
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;

    function resize(): void {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const ratio = window.devicePixelRatio || 1;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function createParticles(): void {
        particles = Array.from({ length: PARTICLES.count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * PARTICLES.speed,
            vy: (Math.random() - 0.5) * PARTICLES.speed,
            radius: PARTICLES.minRadiusPx + Math.random() * (PARTICLES.maxRadiusPx - PARTICLES.minRadiusPx),
        }));
    }

    function step(): void {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.35;

        for (const particle of particles) {
            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0 || particle.x > width) {
                particle.vx *= -1;
            }
            if (particle.y < 0 || particle.y > height) {
                particle.vy *= -1;
            }

            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        window.requestAnimationFrame(step);
    }

    resize();
    createParticles();
    window.requestAnimationFrame(step);

    window.addEventListener('resize', () => {
        resize();
        createParticles();
    });
}
