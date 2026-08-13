# BatNexus — System Architecture

## Overview

BatNexus is a single-tenant SaaS-style operational dashboard: logistics
(orders/drivers/clients), live GPS tracking, a security event center,
and a white-label preview tab. It runs entirely on a classic LAMP-style
stack (no frameworks, no Node.js runtime, no Composer/npm) plus a
small C++ binary for the geodesy calculations behind live tracking.

```
Browser (Bootstrap 5 + TypeScript)
        │  fetch() JSON
        ▼
PHP 8 (procedural) — api/*.php
        │  PDO prepared statements
        ▼
MariaDB (batnexus_db) — views / procedures / triggers / functions
        │
        └── api/tracking.php also shell_exec()s → engine/tracker (C++)
```

## Layers

### 1. Presentation (Bootstrap 5 + TypeScript)

- `templates/header.php` + `templates/sidebar.php` + `templates/footer.php`
  form the shared shell. `public/dashboard.php` is the template loader:
  it validates `?page=`, sets `$pageTitle`/`$activePage`, and `require`s
  the matching `modules/<page>/index.php` fragment between the sidebar
  and footer.
- Each module page is a static Bootstrap skeleton (tables, modals,
  cards) with empty containers identified by `id`. All data fetching,
  DOM rendering, and interactivity is done client-side by the matching
  compiled script in `public/assets/js/<page>.js`, sourced from
  `public/assets/ts/<page>.ts`.
- TypeScript files are native ES modules (`tsconfig.json` →
  `"module": "ES2020"`, `"moduleResolution": "bundler"`), loaded via
  `<script type="module">` — no bundler needed. Shared code
  (`types.ts`, `api.ts`, `dom.ts`) is imported directly.
- Leaflet and the Bootstrap JS bundle are loaded globally via CDN
  `<script>` tags; `leaflet.d.ts` and `bootstrap.d.ts` are small
  hand-written ambient declaration files so strict-mode TypeScript can
  reference `L` and `bootstrap` without resorting to `any`.

### 2. API (PHP, procedural)

- Every endpoint in `api/` starts with `header('Content-Type: application/json')`
  and `require_login_api()` (except `api/gps.php`, which is
  deliberately public — see Live Tracking Flow below).
- All endpoints respond with the shape `{ success: bool, message: string, data?: T }`.
- Every write path (`crud_create`/`crud_update`/`crud_delete`) calls
  `log_security_event()` from `config/auth.php` after the change is
  committed.
- All SQL uses `$pdo->prepare()` + `execute()` — never string
  interpolation. `api/pedidos.php`'s create path wraps the pedido +
  pedido_items insert in a transaction, then calls the
  `sp_atualizar_total_pedido` stored procedure to recompute the total.

### 3. Data (MariaDB)

- `sql/schema.sql` — base tables (see `docs/ERD.md`).
- `sql/views.sql` — `vw_pedidos_completo` (joined listing) and
  `vw_dashboard_summary` (CTE-based KPI consolidation).
- `sql/procedures.sql` — `sp_get_pedidos_paginados`,
  `sp_dashboard_metrics`, `sp_atualizar_total_pedido`.
- `sql/triggers.sql` — `trg_positive_values` (BEFORE UPDATE on
  `pedidos`, clamps negative values / out-of-range coordinates).
- `sql/functions.sql` — `fn_duracao_entrega`, `fn_status_label`.
- `sql/seeds.sql` + `sql/seed_admin.php` — demo dataset and bcrypt
  bootstrap for the `admin` login.

### 4. Tracking Engine (C++)

- `engine/tracker.cpp` is a single, dependency-free translation unit
  (`g++ -O2 -o engine/tracker engine/tracker.cpp -lm`) with a
  hand-rolled minimal JSON parser (no external JSON library, since the
  build command takes no `-I` include paths).
- Input: `{ "points": [{lat,lng,timestamp}], "destination": {lat,lng} }`,
  accepted either as `argv[1]` (how `api/tracking.php` invokes it) or
  piped via stdin (`echo '...' | ./tracker`, for manual testing).
- Computes distance traveled (sum of consecutive Haversine distances),
  distance remaining (Haversine to destination), average speed
  (distance / elapsed time between first and last point), and ETA.
- Output: JSON on stdout, consumed directly by `api/tracking.php`.

## Auth Model

`config/auth.php` is plain functions over `$_SESSION`, no OOP:

- `require_login()` — for full HTML pages, redirects to `/index.php`.
- `require_login_api()` — for JSON endpoints, responds `401` + logs
  `access_denied` instead of redirecting.
- `attempt_login()` / `do_logout()` — wrap `password_verify()` /
  session lifecycle and always call `log_security_event()`.

## Live Tracking Flow

```
iPhone Safari → tracker-mobile.php?driver_id=X   (no auth — link-based)
  → gps-sender.ts: navigator.geolocation.watchPosition()
  → POST /api/gps.php { driver_id, lat, lng, accuracy }
  → INSERT rastreamento_gps
  → Dashboard (tracking.ts) polls GET /api/tracking.php?driver_id=X every 3s
  → PHP loads recent GPS points + destination → shell_exec(engine/tracker)
  → C++ returns distance/speed/ETA/route JSON
  → tracking.ts updates the Leaflet map, stats panel, and progress bar
```

`tracker-mobile.php` intentionally skips `require_login()` — the
driver is not an admin user; the unique `driver_id` link (generated
from the panel and shared over ngrok HTTPS, required for iOS
geolocation) is the access control for that page.

## Why No Frameworks / No npm

This is an academic constraint (see `CLAUDE.md`), not an oversight:
procedural PHP + PDO keeps every request path auditable end-to-end for
grading, and native ES modules + a hand-rolled JSON parser in C++ mean
the whole project builds with exactly three commands (`tsc`, `g++`,
importing the `.sql` files) and no package manager.
