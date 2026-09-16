import { SKELETON } from './animation.config.js';

export function renderSkeletonRows(tbody, columns, rows = SKELETON.rowCount) {
    const cellHtml = '<td><span class="bn-skeleton bn-skeleton-text"></span></td>';
    tbody.innerHTML = Array.from({ length: rows }, () => `<tr class="bn-skeleton-row">${cellHtml.repeat(columns)}</tr>`).join('');
}
export function renderSkeletonList(el, rows = SKELETON.rowCount) {
    el.innerHTML = Array.from({ length: rows }, () => '<li class="list-group-item bg-transparent"><span class="bn-skeleton bn-skeleton-text"></span></li>').join('');
}
