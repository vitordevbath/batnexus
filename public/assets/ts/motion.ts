import {
    ANIMATION_DURATION,
    ANIMATION_EASE,
    CARD_STAGGER,
    ROW_STAGGER,
    BUTTON_HOVER,
    RIPPLE,
    PAGE_TRANSITION,
} from './animation.config.js';
import { playTone } from './sound.js';

/**
 * GSAP-driven motion helpers shared across the whole UI layer. Each
 * transient animation sets `willChange` right before it starts and
 * clears it once it finishes, so the browser only pays the
 * compositing cost while something is actually moving.
 */

export function pageTransitionOut(el: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
        el.style.willChange = 'clip-path, opacity';
        gsap.to(el, {
            clipPath: PAGE_TRANSITION.clipHiddenFromLeft,
            opacity: 0.5,
            duration: PAGE_TRANSITION.outDuration,
            ease: PAGE_TRANSITION.outEase,
            onComplete: () => {
                el.style.willChange = 'auto';
                resolve();
            },
        });
    });
}

export function pageTransitionIn(el: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
        el.style.willChange = 'clip-path, opacity';
        gsap.fromTo(
            el,
            { clipPath: PAGE_TRANSITION.clipHiddenFromRight, opacity: 0.5 },
            {
                clipPath: PAGE_TRANSITION.clipVisible,
                opacity: 1,
                duration: PAGE_TRANSITION.inDuration,
                ease: PAGE_TRANSITION.inEase,
                onComplete: () => {
                    el.style.willChange = 'auto';
                    resolve();
                },
            }
        );
    });
}

export function staggerCardsIn(container: HTMLElement): void {
    const cards = container.querySelectorAll<HTMLElement>('.bn-card');
    if (cards.length === 0) {
        return;
    }

    cards.forEach((card) => {
        card.style.willChange = 'transform, opacity';
    });

    gsap.from(cards, {
        opacity: 0,
        y: CARD_STAGGER.y,
        duration: CARD_STAGGER.duration,
        ease: CARD_STAGGER.ease,
        stagger: { each: CARD_STAGGER.each, from: CARD_STAGGER.from },
        onComplete: () => {
            cards.forEach((card) => {
                card.style.willChange = 'auto';
            });
        },
    });
}

export function staggerRowsIn(container: HTMLElement, rowSelector: string): void {
    const rows = container.querySelectorAll<HTMLElement>(rowSelector);
    if (rows.length === 0) {
        return;
    }

    rows.forEach((row) => {
        row.style.willChange = 'transform, opacity';
    });

    gsap.from(rows, {
        opacity: 0,
        y: ROW_STAGGER.y,
        duration: ROW_STAGGER.duration,
        ease: ROW_STAGGER.ease,
        stagger: { each: ROW_STAGGER.each, from: ROW_STAGGER.from },
        onComplete: () => {
            rows.forEach((row) => {
                row.style.willChange = 'auto';
            });
        },
    });
}

export function scrollContentToTop(): void {
    gsap.to(window, {
        scrollTo: { y: 0 },
        duration: ANIMATION_DURATION.base,
        ease: ANIMATION_EASE.standard,
    });
}

/**
 * Adds a subtle elevated/blurred state to the navbar once the page
 * has scrolled even slightly, using ScrollTrigger (loaded per the
 * requested GSAP + ScrollTrigger CDN stack).
 */
export function bindNavbarScrollElevation(navbar: HTMLElement): void {
    ScrollTrigger.create({
        trigger: document.body,
        start: 'top -1',
        onEnter: () => navbar.classList.add('bn-navbar--scrolled'),
        onLeaveBack: () => navbar.classList.remove('bn-navbar--scrolled'),
    });
}

/**
 * Delegated hover physics for every .btn on the page, present or
 * future (SPA content swaps constantly replace buttons). Box-shadow
 * stays a plain CSS :hover transition — only the scale/lift transform
 * needs GSAP's easing curves. mouseenter/mouseleave don't bubble, but
 * a capture-phase listener on document still sees every one of them.
 */
export function bindButtonHoverPhysics(): void {
    document.addEventListener(
        'mouseenter',
        (event) => {
            const target = event.target;
            if (!(target instanceof Element)) {
                return;
            }
            const button = target.closest<HTMLElement>('.btn');
            if (!button) {
                return;
            }
            button.style.willChange = 'transform';
            gsap.to(button, {
                scale: BUTTON_HOVER.scale,
                y: BUTTON_HOVER.y,
                duration: BUTTON_HOVER.duration,
                ease: BUTTON_HOVER.ease,
            });
        },
        true
    );

    document.addEventListener(
        'mouseleave',
        (event) => {
            const target = event.target;
            if (!(target instanceof Element)) {
                return;
            }
            const button = target.closest<HTMLElement>('.btn');
            if (!button) {
                return;
            }
            gsap.to(button, {
                scale: 1,
                y: 0,
                duration: BUTTON_HOVER.duration,
                ease: BUTTON_HOVER.ease,
                onComplete: () => {
                    button.style.willChange = 'auto';
                },
            });
        },
        true
    );
}

/**
 * Delegated click-position ripple on every .btn, plus the (opt-in,
 * default-off) synthesized click tone. The ripple element removes
 * itself once its CSS animation finishes.
 */
export function bindRippleEffect(): void {
    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) {
            return;
        }
        const button = target.closest<HTMLElement>('.btn');
        if (!button) {
            return;
        }

        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'bn-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
        ripple.style.animationDuration = `${RIPPLE.durationMs}ms`;

        button.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());

        playTone('click');
    });
}
