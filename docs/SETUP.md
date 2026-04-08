# Setup Guide

## 1. Requirements

- Any modern browser
- Optional local static server for development

No Node build tooling is required.

## 2. Run Locally

### Option A: Open File Directly

Open `index.html` in a browser.

### Option B: Serve As Static Site (Recommended)

Use any static server, for example:

```powershell
# Python (if available)
python -m http.server 8080
```

Then open `http://localhost:8080`.

## 3. Configure Demo Content

Edit JSON files in `demo-data/`:

- `clients.json`
- `projects.json`
- `files.json`
- `messages.json`
- `notifications.json`
- `activities.json`

The app loads these at startup.

## 4. Configure Languages

Edit JSON files in `i18n/`:

- `en.json`
- `es.json`
- `pt.json`

Language switches live in the UI and persists in `localStorage`.

## 5. Deploy

Compatible with static hosting platforms:

- GitHub Pages
- Netlify
- Vercel (static)
- Amazon S3 static website hosting

Upload the full folder contents as-is.

## 6. Route Preview

Use hash routes:

- `/index.html#dashboard`
- `/index.html#clients`
- `/index.html#projects`
- `/index.html#files`
- `/index.html#messages`
- `/index.html#settings`

## 7. Pre-Launch Checklist

- Replace demo branding and user profile defaults
- Verify all language files include your custom text
- Validate color contrast after theme edits
- Test on desktop, tablet, and mobile
- Validate keyboard navigation and focus states

## 8. PWA Verification

1. Serve over `https://` or `http://localhost`.
2. Open DevTools > Application:
   - Manifest is detected.
   - Service Worker is active.
   - Cache Storage contains `client-portal-*`.
3. Toggle offline mode in DevTools and reload:
   - App shell still loads.
   - Cached JSON and UI remain available.
