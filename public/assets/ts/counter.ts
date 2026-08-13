import { COUNTER } from './animation.config.js';

/**
 * Tweens a plain-object proxy from 0 to `target` via Anime.js, writing
 * the formatted result into `el` on every frame. `formatter` is the
 * final authority on display precision (Intl for currency, Math.round
 * for integers) — `round` here only smooths the mid-animation look.
 */
export function animateCounter(el: HTMLElement, target: number, formatter: (value: number) => string): void {
    const proxy = { value: 0 };
    anime({
        targets: proxy,
        value: target,
        duration: COUNTER.durationMs,
        easing: COUNTER.easing,
        round: COUNTER.round,
        update: () => {
            el.textContent = formatter(proxy.value);
        },
    });
}
