# Customization Guide

## Branding

### Logo

- Replace the inline SVG in `index.html` sidebar logo section.
- Optional: use `assets/icons/brand-mark.svg` as base.

### Product Name

- Update `app.name` in:
  - `i18n/en.json`
  - `i18n/es.json`
  - `i18n/pt.json`

## Navigation and Modules

### Add a New Module Page

1. Add a sidebar link in `index.html` with `data-page="your-module"`.
2. Add a page container in `#pageContent` with `data-page="your-module"`.
3. Create `js/pages/your-module.js` exposing `window.YourModule` with `init()` and optional `refresh()`.
4. Register it in `js/app.js` inside `pageModules`.

### Remove a Module

- Remove its nav link and page section in `index.html`.
- Remove module registration from `js/app.js`.

## Demo Data Strategy

All business demo content is JSON-based in `demo-data/`.

Recommended workflow:

1. Duplicate current files as backup.
2. Replace records with your target niche examples.
3. Keep IDs stable and relational (`clientId`, `projectId`) to avoid broken links.

## UI Text and Labels

Do not hardcode strings in JS/HTML for production customization.

- Use translation keys with `data-i18n` in HTML.
- Use `I18n.t('key.path', 'fallback')` in JS.

## Storage Keys Used

- `portal-language`
- `portal-theme`
- `portal-accent`
- `portal-profile`
- `portal-notifications`

If you white-label multiple portal instances, namespace these keys.
