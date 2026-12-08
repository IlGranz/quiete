# Quiete

Quiete is the shared design system for my personal apps: one typeface, one spacing and radius scale, one set of animations, and a claymorphism material, while **each app keeps its own fixed color theme**.

**Interactive preview:** <https://ilgranz.github.io/quiete/> (all components, with a theme switcher).

## Themes

| Theme | App | Look |
| --- | --- | --- |
| `recipes` | Recipes and shopping list | Light and natural: oat, sage, terracotta |
| `gym-yellow` | Gym | Dark, warm black with yellow |
| `gym-blue` | Gym (variant) | Dark, cool black with light blue |

Every app uses the same token names (`bg`, `surface`, `ink`, `accent`, …); only the values change. An app usually keeps one theme; the theme switch (a circular reveal from the button) is for places that show more than one, like the preview page.

## What is shared

- **Type:** Manrope (Google Fonts), tabular figures for numbers.
- **Shape:** 4px spacing grid, generous radii, pill-shaped buttons.
- **Material:** claymorphism. Surfaces look puffy (outer shadow, inner light on top, inner shade at the bottom) and squash when pressed. Text fields stay flat on purpose.
- **Motion:** signature moves (Breath, Press, Drop, Fluid, Expand, Milestone, Rise, Morph, Melt, Sheet, Blur, Finish wave, Breathe, Reveal) with shared durations and easing curves; reduced-motion falls back to fades only.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | The interactive preview page served by GitHub Pages |
| `design-system/tokens.json` | The single source of truth for every token |
| `design-system/README.md`, `motion.md`, `app-themes.md`, `code.md` | The brand book |
| `design-system/components/` | Per-component guidelines and live previews, plus `bundle.css` (all component styles) and `bundle.js` (their behaviors, no dependencies) |
| `design-system/assets/Code/` | Ready-to-copy code: `quiete.css` (web), `quiete.tokens.js` and `quiete_native.tsx` (React Native, the native stack of the apps), `quiete_theme.dart` and `quiete_widgets.dart` (Flutter, frozen) |
| `scripts/` | Generators for the code files and the preview page |

The brand book refers to files as `project/…`: in this repository that folder is `design-system/`.

The design system is also kept as a Claude design-system artifact; this repository mirrors it. Files that the artifact page generates on its own (`tokens.css`, `manifest.json`, `api/`) are not included: `design-system/assets/Code/quiete.css` is the compiled CSS to use.

## Using it

**Web**

```html
<html data-theme="recipes">
  <link rel="stylesheet" href="quiete.css">
  <link rel="stylesheet" href="bundle.css">
  <script src="bundle.js" defer></script>
  <body class="q-app">
    <button class="q-btn q-btn--primary">Salva</button>
  </body>
</html>
```

**React Native** (Expo; see `design-system/code.md` for the native modules to install)

```tsx
<QuieteProvider theme="gymYellow">
  <QLoadingButton label="Save workout" doneText="Saved" onPress={save} />
</QuieteProvider>
```

**Flutter** (frozen: kept as it is, no longer updated)

```dart
MaterialApp(theme: QTheme.build(QAppTheme.gymYellow), home: const Home());
```

## Changing a token

1. Edit `design-system/tokens.json`.
2. Regenerate the code files and the preview (Node.js 18+):

   ```sh
   node scripts/generate-code.js
   node scripts/build-preview.js
   ```

3. Copy the updated files from `design-system/assets/Code/` (and `design-system/components/bundle.css` and `bundle.js` for the web) into every app.
