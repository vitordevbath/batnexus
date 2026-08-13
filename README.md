# BatNexus

SaaS-style enterprise management panel — logistics tracking, security
monitoring, and white-label preview. Built as an academic project
(Projeto 3 — Centro Universitário Integrado, 2026).

Dark premium UI: black base (`#0a0a0f`), gold (`#f5c518`), neon green
(`#00ff88`), neon blue (`#00b4ff`).

## Stack

- **Backend**: PHP 8.x (procedural), PDO + MariaDB
- **Frontend**: TypeScript (strict, zero `any`) + Bootstrap 5
- **Tracking engine**: C++ (Haversine formula), invoked via `shell_exec()`
- **Maps**: Leaflet.js (OpenStreetMap tiles)
- **Tunneling**: ngrok (HTTPS on localhost, required for iOS geolocation)

See `docs/ARCHITECTURE.md` for the full system design and
`docs/ERD.md` for the data model.

## Setup

### 1. Database

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS batnexus_db"
mysql -u root -p batnexus_db < sql/schema.sql
mysql -u root -p batnexus_db < sql/views.sql
mysql -u root -p batnexus_db < sql/functions.sql
mysql -u root -p batnexus_db < sql/procedures.sql
mysql -u root -p batnexus_db < sql/triggers.sql
mysql -u root -p batnexus_db < sql/seeds.sql
php sql/seed_admin.php   # sets the real bcrypt hash for the demo admin
```

Demo login after seeding: **admin / admin123**

### 2. Backend

```bash
cp config/local.php.example config/local.php
```

Edit `config/local.php` with your local MariaDB credentials (the
example defaults to `root` with no password, matching a default XAMPP
setup). This file is gitignored — never commit it. `config/db.php`
loads it automatically and refuses to connect with a clear JSON error
if it's missing.

Point XAMPP's Apache (port 8080) at this project's `public/` directory
as the document root, then start Apache from the XAMPP control panel.

### 3. C++ tracking engine

```bash
g++ -O2 -o engine/tracker engine/tracker.cpp -lm
```

Recompile after any change to `engine/tracker.cpp`. Test it manually:

```bash
echo '{"points":[{"lat":-23.55,"lng":-46.63,"timestamp":1000},{"lat":-23.551,"lng":-46.631,"timestamp":1180}],"destination":{"lat":-23.56,"lng":-46.64}}' | ./engine/tracker
```

### 4. TypeScript frontend

```bash
tsc
```

Compiles every file in `public/assets/ts/` to `public/assets/js/`
(already committed, but re-run after any `.ts` change).

### 5. Mobile GPS tracking (optional, for live demo)

```bash
ngrok http 8080
```

Open `https://<ngrok-id>.ngrok-free.app/tracker-mobile.php?driver_id=1`
on an iPhone to start sending live GPS pings for driver #1.

## Directory Structure

See `CLAUDE.md`-equivalent structure documented in `docs/ARCHITECTURE.md`;
top level:

```
api/        REST endpoints (JSON)
config/     PDO connection + session auth middleware
engine/     C++ tracking engine (Haversine/ETA)
modules/    Per-feature Bootstrap views (pedidos, clientes, ...)
public/     Web root (login, dashboard shell, mobile tracker, compiled assets)
sql/        Schema, seeds, views, procedures, triggers, functions
templates/  Shared header/sidebar/footer
docs/       ERD, architecture, rubric mapping
```

## Live Tracking Flow

```
iPhone Safari → tracker-mobile.php?driver_id=X
  → navigator.geolocation.watchPosition()
  → POST /api/gps.php { driver_id, lat, lng, accuracy }
  → INSERT rastreamento_gps
  → Dashboard polls /api/tracking.php?driver_id=X every 3s
  → PHP → C++ engine (Haversine/ETA) → JSON
  → TypeScript updates Leaflet map + stats panel
```
