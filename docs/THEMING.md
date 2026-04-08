# Theming Guide

## Theme Modes

- Light
- Dark
- System

Managed by `js/theme.js`, persisted with `portal-theme`.

## Accent Colors

Available accents:

- indigo
- blue
- green
- purple
- pink
- orange

Persisted with `portal-accent`.

## Core Tokens

Edit `css/variables.css`:

- Color tokens (`--color-*`)
- Background/text tokens (`--bg-*`, `--text-*`)
- Radius/shadow/spacing tokens
- Typography tokens

## Brand Color Override

Use attribute variants on `<html data-accent="...">` and extend in `variables.css`:

```css
[data-accent="teal"] {
  --color-primary: #0d9488;
  --color-primary-hover: #0f766e;
  --color-primary-light: #ccfbf1;
  --color-primary-dark: #115e59;
}
```

## Accessibility When Theming

- Keep text/background contrast high
- Preserve visible focus ring colors
- Verify badge and status readability in dark mode

## Visual Consistency Tips

- Keep semantic colors stable (`success`, `warning`, `error`, `info`)
- Use accent for primary actions and active states only
- Test all modules after changing color tokens
