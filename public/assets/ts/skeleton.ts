import { SKELETON } from './animation.config.js';
export function renderSkeletonRows(tbody: HTMLTableSectionElement, columns: number, rows: number = SKELETON.rowCount): void {
    const cellHtml = '<td><span class="bn-skeleton bn-skeleton-text"></span></td>';
    tbody.innerHTML = Array.from({ length: rows }, () => `<tr class="bn-skeleton-row">${cellHtml.repeat(columns)}</tr>`).join('');
}
export function renderSkeletonList(el: HTMLElement, rows: number = SKELETON.rowCount): void {
    el.innerHTML = Array.from({ length: rows }, () => '<li class="list-group-item bg-transparent"><span class="bn-skeleton bn-skeleton-text"></span></li>').join('');
}
