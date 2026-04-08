# Client Portal Starter Kit - Global B2B Edition

Commercial-grade frontend-first client portal template for agencies, consultants, freelancers, legal teams, architects, and SaaS service providers.

## What This Kit Includes

- Professional SaaS portal layout (sidebar + top header + responsive content grid)
- Dashboard with KPI cards, project progress, activity feed, recent files, active clients, and latest notifications
- Clients, Projects, Files, Messaging, Notifications, and Settings modules
- Light/Dark theme system with accent color switching and persistence
- Internationalization with dynamic switching (`en`, `es`, `pt`) and JSON language files
- Realistic JSON demo datasets for clients/projects/files/messages/notifications/activity
- Accessibility baseline: ARIA labels, skip link, keyboard-friendly controls, focus handling, modal focus trap
- PWA-ready setup: `manifest.webmanifest`, install metadata, and service worker offline caching
- Static hosting compatibility (GitHub Pages, Netlify, Vercel static)

## Tech Stack

- HTML5
- CSS3 (variables + modular stylesheets)
- Vanilla JavaScript (ES6+)
- Zero build step
- No framework lock-in

## Folder Structure

```text
ClientPortalStarterKit/
├── assets/
│   ├── icons/
│   │   ├── brand-mark.svg
│   │   ├── favicon.svg
│   │   ├── icon-192.svg
│   │   ├── icon-512.svg
│   │   └── icon-maskable.svg
│   └── README.md
├── css/
│   ├── variables.css
│   ├── reset.css
│   ├── layout.css
│   ├── components.css
│   ├── pages.css
│   ├── utilities.css
│   └── animations.css
├── js/
│   ├── app.js
│   ├── components.js
│   ├── data.js
│   ├── i18n.js
│   ├── theme.js
│   └── pages/
│       ├── dashboard.js
│       ├── clients.js
│       ├── projects.js
│       ├── files.js
│       ├── messages.js
│       └── settings.js
├── pages/
│   ├── README.md
│   └── preview-links.html
├── i18n/
│   ├── en.json
│   ├── es.json
│   └── pt.json
├── demo-data/
│   ├── clients.json
│   ├── projects.json
│   ├── files.json
│   ├── messages.json
│   ├── notifications.json
│   └── activities.json
├── manifest.webmanifest
├── service-worker.js
├── offline.html
├── docs/
│   ├── SETUP.md
│   ├── CUSTOMIZATION.md
│   ├── LANGUAGE.md
│   ├── THEMING.md
│   └── LOCALIZATION.md
└── index.html
```

## Quick Start

1. Open `index.html` directly, or serve the folder with any static server.
2. Use route hashes for deep links:
   - `#dashboard`
   - `#clients`
   - `#projects`
   - `#files`
   - `#messages`
   - `#settings`
3. Customize branding, language, and demo data.

For full setup and deployment guidance, see [docs/SETUP.md](docs/SETUP.md).

## Core Product Behavior

- Data loads from `/demo-data/*.json` with embedded fallback if unavailable.
- UI translations load from `/i18n/*.json` and switch live without reload.
- Theme and language preferences persist in `localStorage`.
- Page modules initialize lazily on first visit for better startup performance.
- Service worker precaches shell/data assets and supports offline usage.

## PWA Notes

- For service worker and installability, use HTTPS or localhost.
- Opening `index.html` directly from `file://` does not enable service workers.

## Documentation

- Setup: [docs/SETUP.md](docs/SETUP.md)
- Customization: [docs/CUSTOMIZATION.md](docs/CUSTOMIZATION.md)
- Language and localization: [docs/LANGUAGE.md](docs/LANGUAGE.md)
- Theming: [docs/THEMING.md](docs/THEMING.md)

## License / Commercial Usage

This starter kit is intended for commercial template usage, client delivery, and internal portal products.

Replace branding, demo data, and legal text before marketplace publication.
