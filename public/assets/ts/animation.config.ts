/**
 * Typed animation constants for the whole UI layer. No magic numbers
 * or ease strings live inline in motion.ts / counter.ts / cursor.ts /
 * particles.ts / sound.ts / sidebar.ts — everything is defined once,
 * here, and imported.
 */

export interface DurationConfig {
    instant: number;
    fast: number;
    base: number;
    slow: number;
}

export const ANIMATION_DURATION: DurationConfig = {
    instant: 0.15,
    fast: 0.25,
    base: 0.4,
    slow: 0.6,
};

export interface EaseConfig {
    standard: string;
    entrance: string;
    exit: string;
    spring: string;
    sharp: string;
}

export const ANIMATION_EASE: EaseConfig = {
    standard: 'power2.out',
    entrance: 'power3.out',
    exit: 'power2.in',
    spring: 'back.out(1.7)',
    sharp: 'power4.out',
};

export interface StaggerConfig {
    each: number;
    from: 'start' | 'end' | 'center' | 'edges' | 'random';
    y: number;
    duration: number;
    ease: string;
}

export const CARD_STAGGER: StaggerConfig = {
    each: 0.06,
    from: 'start',
    y: 18,
    duration: ANIMATION_DURATION.base,
    ease: ANIMATION_EASE.entrance,
};

export const ROW_STAGGER: StaggerConfig = {
    each: 0.035,
    from: 'start',
    y: 10,
    duration: ANIMATION_DURATION.fast,
    ease: ANIMATION_EASE.entrance,
};

export interface HoverPhysicsConfig {
    scale: number;
    y: number;
    duration: number;
    ease: string;
    shadow: string;
}

export const BUTTON_HOVER: HoverPhysicsConfig = {
    scale: 1.035,
    y: -2,
    duration: ANIMATION_DURATION.fast,
    ease: ANIMATION_EASE.standard,
    shadow: '0 10px 24px -8px rgba(245, 197, 24, 0.35)',
};

export interface RippleConfig {
    durationMs: number;
    scaleEnd: number;
    opacityStart: number;
}

export const RIPPLE: RippleConfig = {
    durationMs: 600,
    scaleEnd: 2.5,
    opacityStart: 0.45,
};

export interface CounterConfig {
    durationMs: number;
    easing: string;
    round: number;
}

export const COUNTER: CounterConfig = {
    durationMs: 1200,
    easing: 'easeOutExpo',
    // A divisor, not a boolean: 100 preserves 2 decimals for currency
    // counters. Formatters still round on their own too (formatCurrencyBRL
    // via Intl, integer counters via Math.round), so this only controls
    // how granular the tween looks mid-animation, not final correctness.
    round: 100,
};

export interface ToastAnimationConfig {
    duration: number;
    ease: string;
    xStart: number;
}

export const TOAST_SPRING: ToastAnimationConfig = {
    duration: ANIMATION_DURATION.slow,
    ease: ANIMATION_EASE.spring,
    xStart: 48,
};

export interface SidebarAnimationConfig {
    collapseDuration: number;
    collapseEase: string;
    expandedWidthPx: number;
    collapsedWidthPx: number;
    indicatorDuration: number;
    indicatorEase: string;
}

export const SIDEBAR_ANIM: SidebarAnimationConfig = {
    collapseDuration: ANIMATION_DURATION.base,
    collapseEase: ANIMATION_EASE.standard,
    expandedWidthPx: 240,
    collapsedWidthPx: 76,
    indicatorDuration: ANIMATION_DURATION.base,
    indicatorEase: ANIMATION_EASE.entrance,
};

export interface PageTransitionConfig {
    outDuration: number;
    inDuration: number;
    outEase: string;
    inEase: string;
    clipVisible: string;
    clipHiddenFromLeft: string;
    clipHiddenFromRight: string;
}

export const PAGE_TRANSITION: PageTransitionConfig = {
    outDuration: ANIMATION_DURATION.fast,
    inDuration: ANIMATION_DURATION.base,
    outEase: ANIMATION_EASE.exit,
    inEase: ANIMATION_EASE.entrance,
    clipVisible: 'inset(0 0% 0 0)',
    clipHiddenFromRight: 'inset(0 100% 0 0)',
    clipHiddenFromLeft: 'inset(0 0 0 100%)',
};

export interface CursorConfig {
    dotSizePx: number;
    trailSizePx: number;
    trailDuration: number;
    trailEase: string;
    colorVar: string;
}

export const CURSOR: CursorConfig = {
    dotSizePx: 8,
    trailSizePx: 30,
    trailDuration: 0.45,
    trailEase: 'power3',
    colorVar: '--bn-gold',
};

export interface ParticlesConfig {
    count: number;
    minRadiusPx: number;
    maxRadiusPx: number;
    speed: number;
    colorVar: string;
}

export const PARTICLES: ParticlesConfig = {
    count: 50,
    minRadiusPx: 1,
    maxRadiusPx: 2.5,
    speed: 0.12,
    colorVar: '--bn-gold',
};

export interface SkeletonConfig {
    rowCount: number;
}

export const SKELETON: SkeletonConfig = {
    rowCount: 5,
};

export interface SoundToneConfig {
    frequency: number;
    durationMs: number;
    type: OscillatorType;
}

export interface SoundConfig {
    click: SoundToneConfig;
    success: SoundToneConfig;
    error: SoundToneConfig;
    volume: number;
}

export const SOUND: SoundConfig = {
    click: { frequency: 720, durationMs: 45, type: 'sine' },
    success: { frequency: 660, durationMs: 160, type: 'sine' },
    error: { frequency: 220, durationMs: 220, type: 'sine' },
    volume: 0.06,
};
