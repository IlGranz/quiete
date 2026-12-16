# Quiete

<p align="center"><img src="design-system/assets/Banner/quiete-banner.webp" width="100%" alt="The four Quiete mascots in clay: the Recipes basket, the Quiete pebble, the Gym stack of weights and the Health heart"></p>

Quiete is the shared design system for my personal apps: one typeface, one spacing and radius scale, one set of animations, and a claymorphism material, while **each app keeps its own fixed color theme**.

**Interactive preview:** <https://ilgranz.github.io/quiete/> (all components grouped by category, each with what it is for and when to use it, and a theme switcher for Recipes, Gym and Health).

## Themes

| Theme | App | Look |
| --- | --- | --- |
| `recipes` | Recipes and shopping list | Light and natural: oat, sage, terracotta |
| `gym-yellow` | Gym | Dark, warm black with yellow |
| `gym-blue` | Gym (variant) | Dark, cool black with light blue |
| `health` | Health to Sheets | Dark and cool: deep sea green-black with teal |

Every app uses the same token names (`bg`, `surface`, `ink`, `accent`, …); only the values change. An app usually keeps one theme; the theme switch (a circular reveal from the button) is for places that show more than one, like the preview page.

## What is shared

- **Type:** Manrope (Google Fonts), tabular figures for numbers.
- **Shape:** 4px spacing grid, generous radii, pill-shaped buttons.
- **Calm color:** no color is too saturated or aggressive: every token stays within OKLCH chroma 0.15 and 85% of what sRGB allows (`node scripts/check-colors.js` checks it, with contrast).
- **Haptics:** nearly every touch vibrates, softer or stronger by what it means; scrolling never does.
- **Material:** claymorphism. Surfaces look puffy (outer shadow, inner light on top, inner shade at the bottom) and squash when pressed. Text fields stay flat on purpose.
- **Motion:** signature moves (Breath, Press, Drop, Fluid, Expand, Milestone, Halo, Rise, Morph, Melt, Sheet, Blur, Finish wave, Breathe, Reveal, Page) with shared durations and easing curves; reduced-motion falls back to fades only.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | The interactive preview page served by GitHub Pages |
| `design-system/tokens.json` | The single source of truth for every token |
| `design-system/README.md`, `motion.md`, `app-themes.md`, `code.md` | The brand book |
| `design-system/components/` | Per-component guidelines and live previews, plus `bundle.css` (all component styles) and `bundle.js` (their behaviors, no dependencies) |
| `design-system/assets/Code/` | The code files: `quiete.css` (web), `quiete.tokens.js`, `quiete_native.tsx` and `native/` (React Native, the native stack of the apps, shipped as the `quiete` package: `quiete_native.tsx` is the single entry point and re-exports the components, one file each, from `native/`), `quiete_theme.dart` and `quiete_widgets.dart` (Flutter, frozen) |
| `design-system/components.json` | The list of components, their web classes, native exports and required states |
| `design-system/inventory.md` | Where each component came from (the first Pasti e spesa, Pasti e spesa, the gym app), the behaviour at the limits, and what has no reference yet |
| `scripts/` | Generators for the code files and the preview page, and the checks (`npm run check`: calm colors and component coverage) |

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

Install the package from this repository, pinned to a release tag, instead of copying the files:

```sh
npm i github:IlGranz/quiete#v0.10.0
```

```tsx
import { QuieteProvider, QLoadingButton } from 'quiete';
import { quiete } from 'quiete/tokens'; // the raw tokens, if needed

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
   node scripts/check-colors.js
   ```

   The last one checks that every color is calm and that the text and control colors keep their contrast; fix whatever it lists before releasing.

3. Web apps: copy the updated `design-system/assets/Code/quiete.css` and `design-system/components/bundle.css` and `bundle.js` into every app.
4. React Native apps: release a new package version (below).

## Releasing the React Native package

The package (`package.json` at the root) ships `quiete_native.tsx` (the entry point), the `native/` folder (one file per component) and `quiete.tokens.js` as source; Metro compiles them inside each Expo app. Apps install it from a Git tag, not from the npm registry.

1. Bump `version` in `package.json`, add the entry at the top of `CHANGELOG.md` and update the tag in the install example above. `npm run check` fails until the three agree.
2. Commit, and when the pull request is merged tag and push: `git tag v0.2.0 && git push origin main v0.2.0`.
3. In each app: `npm i github:IlGranz/quiete#v0.2.0`.

Tests (`npm test`, Jest with Testing Library) import from `quiete`, the package entry, and run in CI with `npm run check` on every pull request.

## To revisit

- **Page and Expand moves.** The owner is not happy yet with the Page transition (and its demo in the Motion preview) or with the Expand (the card that opens into a page). They stay as they are for now; rework the two together, since both are about going to another page.

## License

[MIT](LICENSE).
