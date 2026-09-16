import { COUNTER } from './animation.config.js';

export function animateCounter(el, target, formatter) {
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
