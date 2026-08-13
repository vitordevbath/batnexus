import { SKELETON } from './animation.config.js';

/**
 * Shimmering placeholder rows/list-items, rendered synchronously right
 * before a module's data fetch starts. The static "Carregando..."
 * markup server-rendered into the page is the pre-JS fallback; this
 * replaces it the instant init() runs, well before the real render
 * function overwrites it again with actual data.
 */
export function renderSkeletonRows(tbody: HTMLTableSectionElement, columns: number, rows: number = SKELETON.rowCount): void {
    const cellHtml = '<td><span class="bn-skeleton bn-skeleton-text"></span></td>';
    tbody.innerHTML = Array.from(
        { length: rows },
        () => `<tr class="bn-skeleton-row">${cellHtml.repeat(columns)}</tr>`
    ).join('');
}

export function renderSkeletonList(el: HTMLElement, rows: number = SKELETON.rowCount): void {
    el.innerHTML = Array.from(
        { length: rows },
        () => '<li class="list-group-item bg-transparent"><span class="bn-skeleton bn-skeleton-text"></span></li>'
    ).join('');
}
