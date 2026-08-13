/**
 * Minimal ambient declaration for the subset of Anime.js used by
 * counter.ts (tweening a plain-object proxy value and reading it back
 * on every frame). Loaded globally via CDN (no npm/@types).
 */
interface AnimeInstance {
    readonly completed: boolean;
}

interface AnimeParams {
    targets: object;
    duration?: number;
    easing?: string;
    round?: number | boolean;
    update?: (anim: AnimeInstance) => void;
    complete?: (anim: AnimeInstance) => void;
    [property: string]: unknown;
}

declare function anime(params: AnimeParams): AnimeInstance;
