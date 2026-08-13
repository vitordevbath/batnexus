/**
 * Minimal ambient declarations for the subset of the Bootstrap 5 JS
 * bundle used to close modals programmatically after a successful
 * form submit. Loaded globally via CDN (no npm/@types).
 */
declare namespace bootstrap {
    class Modal {
        constructor(element: Element, options?: Record<string, unknown>);
        show(): void;
        hide(): void;
        static getOrCreateInstance(element: Element): Modal;
    }

    class Offcanvas {
        constructor(element: Element, options?: Record<string, unknown>);
        show(): void;
        hide(): void;
        static getOrCreateInstance(element: Element): Offcanvas;
    }

    class Tooltip {
        constructor(element: Element, options?: Record<string, unknown>);
        dispose(): void;
        static getInstance(element: Element): Tooltip | null;
        static getOrCreateInstance(element: Element, options?: Record<string, unknown>): Tooltip;
    }
}
