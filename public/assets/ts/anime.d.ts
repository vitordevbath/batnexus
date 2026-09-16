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
