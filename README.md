# SRETMI — Portfolio Frontend (`sretmi.com`)

Corporate-minimalist personal engineering portfolio built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, and **React Router**.

- **Live Site:** [https://sretmi.com](https://sretmi.com)
- **Backend & Admin Repo:** [Sretmi/sretmi-backend](https://github.com/Sretmi/sretmi-backend)

## Key Features

- **Bilingual (EN / TR):** Defaults to English with instant Turkish switching (`localStorage` + `?lang=tr|en`).
- **No-Flash Light & Dark Themes:** Warm architectural light theme and sleek dark charcoal mode with `#D64527` corporate vermilion accents and zero FOUC on reload.
- **API-Driven Content:** Fetches localized site profile, experience timeline, projects, and PDF CV from `https://api.sretmi.com`.
- **Contact & Security:** Integrated Cloudflare Turnstile widget + server-side rate limiting.
- **Privacy-First Analytics:** Non-blocking `keepalive` page view and CV download events without cookies or third-party trackers.

## System Architecture

```mermaid
flowchart LR
    User["Visitor Browser"] -->|HTTPS| CF_DNS["Cloudflare DNS (DNS Only)"]
    CF_DNS --> CF_CDN["AWS CloudFront + ACM TLS"]
    CF_CDN -->|"OAC (Private)"| S3_FE["Private S3 Bucket (Frontend)"]

    User -->|"HTTPS /api & /storage"| CF_EDGE["Cloudflare Edge + Tunnel"]
    CF_EDGE -->|"Outbound Tunnel (Zero Inbound)"| CFD["cloudflared Container"]
    CFD -->|"HTTP :8000"| APP["FrankenPHP (PHP 8.5 / Laravel 13 / Filament v5)"]
    APP --> EBS["Persistent EBS (SQLite + Media)"]
    EBS -->|"Daily systemd sqlite3 .backup"| S3_BK["Private S3 Backup Bucket (30d Lifecycle)"]

    GHA["GitHub Actions (OIDC, No Static Keys)"] -->|"S3 Sync + Invalidation"| CF_CDN
    GHA -->|"AWS SSM Deploy + Rollback"| APP
```

## Local Development

```bash
cp .env.example .env
pnpm install
pnpm dev
```

### Scripts

- `pnpm dev` — Start local Vite 8 dev server (`http://localhost:5173`)
- `pnpm lint` — Run `oxlint`
- `pnpm build` — Type-check (`tsc -b`) and build production bundle (`dist/`)

## Deployment (OIDC CI/CD)

Pull requests run `lint` and `build` checks only. Pushes to `main` authenticate to AWS via **GitHub OIDC** (zero long-lived access keys), sync `dist/` to the private S3 bucket, and invalidate CloudFront.
