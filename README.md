# Quiete

Quiete is the shared design system for my personal apps: one typeface, one spacing and radius scale, one set of animations, and a claymorphism material, while **each app keeps its own fixed color theme**.

**Interactive preview:** <https://ilgranz.github.io/quiete/> (all components, with a theme switcher).

## Themes

| Theme | App | Look |
| --- | --- | --- |
| `ricette` | Recipes and shopping list | Light and natural: oat, sage, terracotta |
| `palestra-giallo` | Gym | Dark, warm black with yellow |
| `palestra-azzurro` | Gym (variant) | Dark, cool black with light blue |

Every app uses the same token names (`bg`, `surface`, `ink`, `accent`, …); only the values change. An app picks one theme and never switches it.

## What is shared

- **Type:** Manrope (Google Fonts), tabular figures for numbers.
- **Shape:** 4px spacing grid, generous radii, pill-shaped buttons.
- **Material:** claymorphism. Surfaces look puffy (outer shadow, inner light on top, inner shade at the bottom) and squash when pressed. Text fields stay flat on purpose.
- **Motion:** six signature moves (Respiro, Pressione, Goccia, Scivolo, Espansione, Traguardo) with shared durations and easing curves; reduced-motion falls back to fades only.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | The interactive preview page served by GitHub Pages |
| `design-system/tokens.json` | The single source of truth for every token |
| `design-system/README.md`, `animazioni.md`, `temi-app.md`, `codice.md` | The brand book (in Italian) |
| `design-system/components/` | Per-component guidelines and live previews, plus `bundle.css` with all component styles |
| `design-system/assets/Codice/` | Ready-to-copy code: `quiete.css` (web), `quiete_theme.dart` (Flutter), `quiete.tokens.js` (React Native / JS) |
| `scripts/` | Generators for the code files and the preview page |

The brand book refers to files as `project/…`: in this repository that folder is `design-system/`.

The design system is also kept as a Claude design-system artifact; this repository mirrors it. Files that the artifact page generates on its own (`tokens.css`, `manifest.json`, `api/`) are not included: `design-system/assets/Codice/quiete.css` is the compiled CSS to use.

## Using it

**Web**

```html
<html data-theme="ricette">
  <link rel="stylesheet" href="quiete.css">
  <link rel="stylesheet" href="bundle.css">
  <body class="q-app">
    <button class="q-btn q-btn--primary">Salva</button>
  </body>
</html>
```

**Flutter** (needs `google_fonts`)

```dart
MaterialApp(theme: QTheme.build(QAppTheme.palestraGiallo), home: const Home());
```

**React Native**

```js
import { quiete } from './quiete.tokens';
const c = quiete.themes.ricette;
```

## Changing a token

1. Edit `design-system/tokens.json`.
2. Regenerate the code files and the preview (Node.js 18+):

   ```sh
   node scripts/generate-code.js
   node scripts/build-preview.js
   ```

3. Copy the updated files from `design-system/assets/Codice/` (and `design-system/components/bundle.css` for the web) into every app.
