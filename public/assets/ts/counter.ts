import { COUNTER } from './animation.config.js';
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
