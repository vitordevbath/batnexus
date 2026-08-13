import { CURSOR, ANIMATION_DURATION, ANIMATION_EASE } from './animation.config.js';
import { getCssVar } from './dom.js';

const HOVER_TARGET_SELECTOR = 'a, button, .btn, .bn-nav-link';

let initialized = false;

/**
 * Custom gold cursor dot + lagging trail, desktop-only (fine pointer,
 * no reduced-motion preference). Never invoked on tracker-mobile.php.
 */
export function initCursor(): void {
    if (initialized) {
        return;
    }
    if (!window.matchMedia('(pointer: fine)').matches) {
        return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }
    initialized = true;

    const color = getCssVar(CURSOR.colorVar) || '#f5c518';

    const dot = document.createElement('div');
    dot.className = 'bn-cursor-dot';
    dot.style.width = `${CURSOR.dotSizePx}px`;
    dot.style.height = `${CURSOR.dotSizePx}px`;
    dot.style.marginLeft = `${-CURSOR.dotSizePx / 2}px`;
    dot.style.marginTop = `${-CURSOR.dotSizePx / 2}px`;
    dot.style.backgroundColor = color;

    const trail = document.createElement('div');
    trail.className = 'bn-cursor-trail';
    trail.style.width = `${CURSOR.trailSizePx}px`;
    trail.style.height = `${CURSOR.trailSizePx}px`;
    trail.style.marginLeft = `${-CURSOR.trailSizePx / 2}px`;
    trail.style.marginTop = `${-CURSOR.trailSizePx / 2}px`;
    trail.style.borderColor = color;

    document.body.appendChild(dot);
    document.body.appendChild(trail);
    document.body.classList.add('bn-cursor-active');

    const setDotX = gsap.quickTo(dot, 'x', { duration: 0.05, ease: 'none' });
    const setDotY = gsap.quickTo(dot, 'y', { duration: 0.05, ease: 'none' });
    const setTrailX = gsap.quickTo(trail, 'x', { duration: CURSOR.trailDuration, ease: CURSOR.trailEase });
    const setTrailY = gsap.quickTo(trail, 'y', { duration: CURSOR.trailDuration, ease: CURSOR.trailEase });

    document.addEventListener('mousemove', (event) => {
        setDotX(event.clientX);
        setDotY(event.clientY);
        setTrailX(event.clientX);
        setTrailY(event.clientY);
    });

    // Scale is driven through GSAP (not a CSS class) because quickTo
    // already owns this element's `transform` for x/y — a CSS class
    // toggling `transform: scale()` would just be clobbered by it.
    const setTrailScale = gsap.quickTo(trail, 'scale', { duration: ANIMATION_DURATION.fast, ease: ANIMATION_EASE.standard });

    document.addEventListener('mousedown', () => setTrailScale(0.8));
    document.addEventListener('mouseup', () => setTrailScale(1));

    document.addEventListener(
        'mouseenter',
        (event) => {
            const target = event.target;
            if (target instanceof Element && target.closest(HOVER_TARGET_SELECTOR)) {
                setTrailScale(1.4);
            }
        },
        true
    );
    document.addEventListener(
        'mouseleave',
        (event) => {
            const target = event.target;
            if (target instanceof Element && target.closest(HOVER_TARGET_SELECTOR)) {
                setTrailScale(1);
            }
        },
        true
    );
}
