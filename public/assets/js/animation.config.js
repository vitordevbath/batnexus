/**
 * Typed animation constants for the whole UI layer. No magic numbers
 * or ease strings live inline in motion.ts / counter.ts / cursor.ts /
 * particles.ts / sound.ts / sidebar.ts — everything is defined once,
 * here, and imported.
 */
export const ANIMATION_DURATION = {
    instant: 0.15,
    fast: 0.25,
    base: 0.4,
    slow: 0.6,
};
export const ANIMATION_EASE = {
    standard: 'power2.out',
    entrance: 'power3.out',
    exit: 'power2.in',
    spring: 'back.out(1.7)',
    sharp: 'power4.out',
};
export const CARD_STAGGER = {
    each: 0.06,
    from: 'start',
    y: 18,
    duration: ANIMATION_DURATION.base,
    ease: ANIMATION_EASE.entrance,
};
export const ROW_STAGGER = {
    each: 0.035,
    from: 'start',
    y: 10,
    duration: ANIMATION_DURATION.fast,
    ease: ANIMATION_EASE.entrance,
};
export const BUTTON_HOVER = {
    scale: 1.035,
    y: -2,
    duration: ANIMATION_DURATION.fast,
    ease: ANIMATION_EASE.standard,
    shadow: '0 10px 24px -8px rgba(245, 197, 24, 0.35)',
};
export const RIPPLE = {
    durationMs: 600,
    scaleEnd: 2.5,
    opacityStart: 0.45,
};
export const COUNTER = {
    durationMs: 1200,
    easing: 'easeOutExpo',
    // A divisor, not a boolean: 100 preserves 2 decimals for currency
    // counters. Formatters still round on their own too (formatCurrencyBRL
    // via Intl, integer counters via Math.round), so this only controls
    // how granular the tween looks mid-animation, not final correctness.
    round: 100,
};
export const TOAST_SPRING = {
    duration: ANIMATION_DURATION.slow,
    ease: ANIMATION_EASE.spring,
    xStart: 48,
};
export const SIDEBAR_ANIM = {
    collapseDuration: ANIMATION_DURATION.base,
    collapseEase: ANIMATION_EASE.standard,
    expandedWidthPx: 240,
    collapsedWidthPx: 76,
    indicatorDuration: ANIMATION_DURATION.base,
    indicatorEase: ANIMATION_EASE.entrance,
};
export const PAGE_TRANSITION = {
    outDuration: ANIMATION_DURATION.fast,
    inDuration: ANIMATION_DURATION.base,
    outEase: ANIMATION_EASE.exit,
    inEase: ANIMATION_EASE.entrance,
    clipVisible: 'inset(0 0% 0 0)',
    clipHiddenFromRight: 'inset(0 100% 0 0)',
    clipHiddenFromLeft: 'inset(0 0 0 100%)',
};
export const CURSOR = {
    dotSizePx: 8,
    trailSizePx: 30,
    trailDuration: 0.45,
    trailEase: 'power3',
    colorVar: '--bn-gold',
};
export const PARTICLES = {
    count: 50,
    minRadiusPx: 1,
    maxRadiusPx: 2.5,
    speed: 0.12,
    colorVar: '--bn-gold',
};
export const SKELETON = {
    rowCount: 5,
};
export const SOUND = {
    click: { frequency: 720, durationMs: 45, type: 'sine' },
    success: { frequency: 660, durationMs: 160, type: 'sine' },
    error: { frequency: 220, durationMs: 220, type: 'sine' },
    volume: 0.06,
};
