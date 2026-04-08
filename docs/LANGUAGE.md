# Language Guide

## Supported Languages

- English (`en`) - default
- Spanish (`es`)
- Portuguese Brazil (`pt`)

## Where Translations Live

- `i18n/en.json`
- `i18n/es.json`
- `i18n/pt.json`

## Add or Edit Translations

1. Add or edit keys in all three language files.
2. Keep key paths consistent across files.
3. Test switching language from the header selector.

## Translation in HTML

Use attributes:

- `data-i18n="section.key"`
- `data-i18n-placeholder="section.key"`
- `data-i18n-title="section.key"`
- `data-i18n-aria-label="section.key"`

## Translation in JavaScript

```javascript
I18n.t('dashboard.title', 'Dashboard');
```

## Adding a New Language

1. Create a new file in `i18n/` (for example `fr.json`).
2. Add language code in `js/i18n.js` `supportedLanguages`.
3. Add language option in `index.html` language dropdown.
4. Ensure all keys exist in the new file.

## Quality Checklist

- No missing key fallbacks visible in UI
- Plurals and status labels make sense in each language
- Action buttons, toasts, and ARIA labels are translated
