# BatNexus — Rubric Requirements Mapping

Reference for defending the project: every graded requirement below
points at the exact file(s) that implement it.

## 1. MariaDB Advanced Features

| Requirement | Implementation |
|---|---|
| CTEs | `sql/views.sql` → `vw_dashboard_summary` (uses `pedidos_validos`, `por_status`, `entregas_concluidas` CTEs) |
| Views | `sql/views.sql` → `vw_pedidos_completo`, `vw_dashboard_summary`, `vw_entregadores_ativos` |
| Stored Procedures | `sql/procedures.sql` → `sp_get_pedidos_paginados`, `sp_dashboard_metrics`, `sp_atualizar_total_pedido` |
| Trigger (BEFORE UPDATE) | `sql/triggers.sql` → `trg_positive_values` on `pedidos`, `trg_pedido_items_positive` on `pedido_items` |
| Functions | `sql/functions.sql` → `fn_duracao_entrega(pedido_id)`, `fn_status_label(status)` |

Called from PHP via `CALL sp_...()` in `api/pedidos.php` (see
`handleGetPedidos`, `handleCreatePedido`).

## 2. Bootstrap 5 + Template System + 3 CRUDs

| Requirement | Implementation |
|---|---|
| Template system | `templates/header.php`, `templates/sidebar.php`, `templates/footer.php`, loaded by `public/dashboard.php` |
| Navbar | `templates/header.php` |
| Cards | `.bn-card` usage across `modules/overview/index.php`, `modules/tracking/index.php`, etc. |
| Modal (CRUD forms) | `modules/pedidos/index.php` (`#pedidoModal`), `modules/entregadores/index.php` (`#entregadorModal`), `modules/clientes/index.php` (`#clienteModal`) |
| Toast (feedback) | `public/assets/ts/dom.ts` → `showToast()`, used by every CRUD action |
| Badges (status) | `.bn-status-*` classes, rendered by `dashboard.ts`/`pedidos.ts`/`entregadores.ts` |
| Table | All module list views |
| Offcanvas (mobile sidebar) | `templates/sidebar.php` → `#bnSidebarOffcanvas` |
| Progress bars | `modules/tracking/index.php` → `#tracking-progress-bar` |
| CRUD 1 — Pedidos | `modules/pedidos/`, `api/pedidos.php`, `public/assets/ts/pedidos.ts` |
| CRUD 2 — Entregadores | `modules/entregadores/`, `api/entregadores.php`, `public/assets/ts/entregadores.ts` |
| CRUD 3 — Clientes | `modules/clientes/`, `api/clientes.php`, `public/assets/ts/clientes.ts` |

All deletes are soft deletes (`ativo = 0`) per `CLAUDE.md` — never
`DELETE FROM` on business tables.

## 3. TypeScript — Strict Typing, Array Methods, Edge Cases

| Requirement | Implementation |
|---|---|
| `strict: true`, zero `any` | `tsconfig.json`; ambient `leaflet.d.ts` / `bootstrap.d.ts` replace what would otherwise be `any` for CDN globals |
| `.reduce()` — financial aggregation | `dashboard.ts` → `computeOverviewMetrics()` (faturamento total, per-cliente totals); `security.ts` → `renderHourlyChart()` (max count) |
| `.filter()` — business segmentation | `dashboard.ts` → active drivers count; API endpoints filter by `status`/`search` query params |
| `.map()` — data transformation | `dashboard.ts`, `pedidos.ts`, `entregadores.ts`, `clientes.ts`, `security.ts` — every table/list render |
| Ranking via `Record<string, number>` | `dashboard.ts` → `faturamentoPorCliente` counter object, sorted into `rankingClientes` |
| Empty-array edge cases | Every render function checks `.length === 0` and shows "Nenhum dado registrado." (see `renderPedidosTable`, `renderStatusBreakdown`, `renderIpFrequency`, etc.) |
| DOM safety (`if (element)`) | `public/assets/ts/dom.ts` → `byId<T>()` returns `T | null`; every call site checks it before use — no `!` assertions anywhere in the codebase |
| async/await + try/catch | `public/assets/ts/api.ts` → `apiRequest()` wraps every `fetch()` |
| Single-responsibility functions | Each `.ts` file separates fetch (`fetchX`), process (`computeX`/`collectX`), and render (`renderX`) functions |

## 4. Live Tracking (C++ + PHP + Leaflet)

| Requirement | Implementation |
|---|---|
| Haversine formula | `engine/tracker.cpp` → `haversineKm()` |
| PHP ↔ C++ integration | `api/tracking.php` → `shell_exec(escapeshellarg($binary) . ' ' . escapeshellarg($payload))` |
| Leaflet map | `public/assets/ts/tracking.ts`, ambient-typed via `leaflet.d.ts` |
| 3-second polling | `tracking.ts` → `startPolling()` (`window.setInterval(..., 3000)`) |
| Mobile GPS sender | `public/tracker-mobile.php` + `public/assets/ts/gps-sender.ts` |

## 5. Security Center

| Requirement | Implementation |
|---|---|
| All event types logged | `config/auth.php` → `log_security_event()`, called from `attempt_login`, `do_logout`, `require_login_api`, and every CRUD handler in `api/*.php` |
| Events-per-hour chart | `api/security-logs.php` (`hourly` aggregation) + `security.ts` → `renderHourlyChart()` |
| Recent log feed | `security.ts` → `renderLogsTable()` |
| IP frequency table | `api/security-logs.php` (`ip_frequency`) + `security.ts` → `renderIpFrequency()` |
| `login_failed` spike alert | `api/security-logs.php` (`failed_login_alert`, ≥3 in last hour) + `security.ts` → `renderAlertBanner()` |

## 6. White Label Preview

`modules/whitelabel/index.php` + `public/assets/ts/whitelabel.ts` —
live color/brand-name preview applied to a mock panel card, entirely
client-side (no persistence, explicitly a simulation per the on-page
copy).
