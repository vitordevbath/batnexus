import { apiGet } from './api.js';
import { byId } from './dom.js';
import { pageTransitionOut, pageTransitionIn, staggerCardsIn, staggerRowsIn, scrollContentToTop } from './motion.js';
/**
 * Mirrors the $allowedPages whitelist already enforced server-side in
 * dashboard.php. Duplicated by necessity (PHP and TS are separate
 * runtimes) rather than by accident — this replaces the page-key map
 * that used to live in footer.php's per-page <script> selection.
 */
const MODULE_LOADERS = {
    overview: () => import('./dashboard.js'),
    pedidos: () => import('./pedidos.js'),
    entregadores: () => import('./entregadores.js'),
    clientes: () => import('./clientes.js'),
    tracking: () => import('./tracking.js'),
    security: () => import('./security.js'),
    whitelabel: () => import('./whitelabel.js'),
};
const PAGE_TITLE_SUFFIX = ' — BatNexus';
let currentPage = null;
let currentModule = null;
let isNavigating = false;
function isAllowedPage(value) {
    return Object.prototype.hasOwnProperty.call(MODULE_LOADERS, value);
}
/**
 * Navigating away while a modal or the mobile offcanvas is open would
 * otherwise leave orphaned .modal-backdrop elements and a stuck
 * body scroll-lock once #bn-main-content is replaced.
 */
function closeOpenOverlays() {
    document.querySelectorAll('.modal.show').forEach((modalEl) => {
        bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    });
    const offcanvasEl = document.getElementById('bnSidebarOffcanvas');
    if (offcanvasEl && offcanvasEl.classList.contains('show')) {
        bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).hide();
    }
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => backdrop.remove());
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('padding-right');
}
async function loadAndInitModule(page) {
    const mod = await MODULE_LOADERS[page]();
    currentModule = mod;
    await mod.init();
}
function updateActiveNav(page) {
    document.querySelectorAll('.bn-nav-link').forEach((link) => {
        link.classList.toggle('active', link.dataset.page === page);
    });
    document.dispatchEvent(new CustomEvent('bn:navigated'));
}
export async function navigateTo(page, options) {
    if (isNavigating || page === currentPage) {
        return;
    }
    const mainEl = byId('bn-main-content');
    if (!mainEl) {
        return;
    }
    isNavigating = true;
    closeOpenOverlays();
    try {
        const [res] = await Promise.all([
            apiGet(`/dashboard.php?page=${encodeURIComponent(page)}&spa=1`),
            pageTransitionOut(mainEl),
        ]);
        if (!res.success || res.data === undefined) {
            // Session expired, or something went wrong server-side: a real
            // navigation lets dashboard.php's normal require_login()/whitelist
            // logic take over exactly as it would on a fresh page load.
            window.location.href = `/dashboard.php?page=${encodeURIComponent(page)}`;
            return;
        }
        currentModule?.cleanup?.();
        mainEl.innerHTML = res.data.html;
        mainEl.dataset.bnPage = page;
        document.title = `${res.data.title}${PAGE_TITLE_SUFFIX}`;
        currentPage = page;
        if (options.push) {
            history.pushState({ page }, '', `/dashboard.php?page=${page}`);
        }
        await loadAndInitModule(page);
        updateActiveNav(page);
        scrollContentToTop();
        await pageTransitionIn(mainEl);
        staggerCardsIn(mainEl);
        staggerRowsIn(mainEl, 'tbody tr');
    }
    finally {
        isNavigating = false;
    }
}
function bindNavClicks() {
    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) {
            return;
        }
        const link = target.closest('.bn-nav-link');
        if (!link) {
            return;
        }
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        const page = link.dataset.page;
        if (page === undefined || !isAllowedPage(page)) {
            return;
        }
        event.preventDefault();
        void navigateTo(page, { push: true });
    });
}
function bindPopState() {
    window.addEventListener('popstate', (event) => {
        const state = event.state;
        const page = state?.page;
        if (page !== undefined && isAllowedPage(page)) {
            void navigateTo(page, { push: false });
        }
    });
}
export function initRouter() {
    const mainEl = byId('bn-main-content');
    if (!mainEl) {
        return;
    }
    const initialPage = mainEl.dataset.bnPage;
    if (initialPage !== undefined && isAllowedPage(initialPage)) {
        currentPage = initialPage;
        history.replaceState({ page: initialPage }, '', window.location.href);
        void loadAndInitModule(initialPage).then(() => {
            staggerCardsIn(mainEl);
            staggerRowsIn(mainEl, 'tbody tr');
        });
    }
    bindNavClicks();
    bindPopState();
}
