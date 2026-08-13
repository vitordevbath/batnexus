import { ANIMATION_DURATION, ANIMATION_EASE, CARD_STAGGER, ROW_STAGGER, PAGE_TRANSITION } from './animation.config.js';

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
