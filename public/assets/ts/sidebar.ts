import { SIDEBAR_ANIM } from './animation.config.js';
import { byId } from './dom.js';

const COLLAPSE_STORAGE_KEY = 'bn-sidebar-collapsed';

function positionIndicator(): void {
    const nav = byId<HTMLUListElement>('bn-sidebar-nav');
    const indicator = byId<HTMLSpanElement>('bn-nav-indicator');
    if (!nav || !indicator) {
        return;
    }

    const activeLink = nav.querySelector<HTMLAnchorElement>('.bn-nav-link.active');
    if (!activeLink) {
        indicator.style.opacity = '0';
        return;
    }

    indicator.style.opacity = '1';
    indicator.style.height = `${activeLink.offsetHeight}px`;
    gsap.to(indicator, {
        y: activeLink.offsetTop,
        duration: SIDEBAR_ANIM.indicatorDuration,
        ease: SIDEBAR_ANIM.indicatorEase,
    });
}

/**
 * Tooltips only make sense once the label text is hidden (collapsed
 * rail mode) — while expanded, a native `title` tooltip would just
 * duplicate the visible label, so the attributes are added/removed
 * entirely rather than toggled some other way.
 */
function applyTooltips(aside: HTMLElement, enable: boolean): void {
    aside.querySelectorAll<HTMLAnchorElement>('.bn-nav-link').forEach((link) => {
        if (enable) {
            const label = link.textContent?.trim() ?? '';
            link.setAttribute('title', label);
            link.setAttribute('data-bs-toggle', 'tooltip');
            link.setAttribute('data-bs-placement', 'right');
            bootstrap.Tooltip.getOrCreateInstance(link);
        } else {
            bootstrap.Tooltip.getInstance(link)?.dispose();
            link.removeAttribute('title');
            link.removeAttribute('data-bs-toggle');
            link.removeAttribute('data-bs-placement');
        }
    });
}

function updateToggleIcon(collapsed: boolean): void {
    const toggleBtn = byId<HTMLButtonElement>('bn-sidebar-collapse-toggle');
    if (!toggleBtn) {
        return;
    }
    const icon = toggleBtn.querySelector('i');
    if (icon) {
        icon.className = collapsed ? 'bi bi-chevron-right' : 'bi bi-chevron-left';
    }
    toggleBtn.setAttribute('aria-label', collapsed ? 'Expandir menu' : 'Recolher menu');
}

function setCollapsed(aside: HTMLElement, collapsed: boolean, animate: boolean): void {
    const width = collapsed ? SIDEBAR_ANIM.collapsedWidthPx : SIDEBAR_ANIM.expandedWidthPx;
    aside.classList.toggle('bn-sidebar--collapsed', collapsed);

    if (animate) {
        gsap.to(aside, {
            width,
            duration: SIDEBAR_ANIM.collapseDuration,
            ease: SIDEBAR_ANIM.collapseEase,
            onComplete: positionIndicator,
        });
    } else {
        gsap.set(aside, { width });
    }

    applyTooltips(aside, collapsed);
    updateToggleIcon(collapsed);
    window.localStorage.setItem(COLLAPSE_STORAGE_KEY, collapsed ? '1' : '0');
}

function bindCollapseToggle(aside: HTMLElement): void {
    const toggleBtn = byId<HTMLButtonElement>('bn-sidebar-collapse-toggle');
    if (!toggleBtn) {
        return;
    }
    toggleBtn.addEventListener('click', () => {
        setCollapsed(aside, !aside.classList.contains('bn-sidebar--collapsed'), true);
    });
}

export function initSidebar(): void {
    const aside = byId<HTMLElement>('bn-sidebar-aside');
    if (aside) {
        const startCollapsed = window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1';
        setCollapsed(aside, startCollapsed, false);
        bindCollapseToggle(aside);
    }

    positionIndicator();
    document.addEventListener('bn:navigated', positionIndicator);
    window.addEventListener('resize', positionIndicator);
}
