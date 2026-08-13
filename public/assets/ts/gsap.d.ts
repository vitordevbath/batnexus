/**
 * Minimal ambient declarations for the subset of GSAP 3 (core +
 * ScrollTrigger + ScrollToPlugin) used across the animation layer.
 * Loaded globally via CDN (no npm/@types), matching the existing
 * bootstrap.d.ts / leaflet.d.ts pattern: only what is actually called
 * is declared, so strict mode and "zero any" stay honest.
 */
type GSAPTarget = string | Element | Element[] | NodeListOf<Element> | Window;

interface GSAPStaggerVars {
    each?: number;
    amount?: number;
    from?: 'start' | 'end' | 'center' | 'edges' | 'random';
}

interface GSAPScrollToVars {
    y?: number | string;
    x?: number | string;
}

interface GSAPTweenVars {
    opacity?: number;
    x?: number | string;
    y?: number | string;
    scale?: number;
    width?: number | string;
    clipPath?: string;
    boxShadow?: string;
    duration?: number;
    delay?: number;
    ease?: string;
    stagger?: number | GSAPStaggerVars;
    scrollTo?: number | GSAPScrollToVars;
    onStart?: () => void;
    onComplete?: () => void;
}

interface GSAPTween {
    kill(): void;
}

declare namespace gsap {
    function to(target: GSAPTarget, vars: GSAPTweenVars): GSAPTween;
    function from(target: GSAPTarget, vars: GSAPTweenVars): GSAPTween;
    function fromTo(target: GSAPTarget, fromVars: GSAPTweenVars, toVars: GSAPTweenVars): GSAPTween;
    function set(target: GSAPTarget, vars: GSAPTweenVars): void;
    function quickTo(target: GSAPTarget, property: string, vars: GSAPTweenVars): (value: number) => void;
    function registerPlugin(...plugins: unknown[]): void;
}

interface ScrollTriggerVars {
    trigger: GSAPTarget;
    start?: string;
    end?: string;
    onEnter?: () => void;
    onLeaveBack?: () => void;
}

interface ScrollTriggerInstance {
    kill(): void;
}

declare const ScrollTrigger: {
    create(vars: ScrollTriggerVars): ScrollTriggerInstance;
};

declare const ScrollToPlugin: unknown;
