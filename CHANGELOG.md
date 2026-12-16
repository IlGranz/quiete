# Changelog

All notable changes to the React Native package. Each version is a Git tag (`vX.Y.Z`) that the apps install with `npm i github:IlGranz/quiete#vX.Y.Z`. The newest version comes first, and `npm run check` fails when it differs from `version` in `package.json`.

## 0.10.0 - 2026-12-16

- `QTabBar` / `QFloatingTabBar`: the selected tab carries one small dimple, Sassolino's, pressed into the clay near its right edge (10 × 8, tilted). It is drawn inside the moving pill, so there is only ever one, it travels with the pill and it takes no touch and no reader focus. New prop `dimple`: `'top'` (default), `'bottom'` (when a badge sits at the top right, like a shopping-list counter) or `'none'`. Segments are unchanged.
- New `QAbout`: the About page card, layout "Sul bordo". The app's mascot rests on the top edge of a clay card with the app's name, its version (pass the running one), an optional line under it, and the signature "Parte di Quiete" with a small Sassolino. Three taps on the mascot (within 1.4 s of each other) play the app's scene once on one Skia canvas and one clock: `gym` "In equilibrio" (1260 ms), `meals` "Sassolino nel cestino" (930 ms), `health` "Spalla a spalla" (1340 ms). The last pose stays until `focused` turns false; taps during the scene and on the last pose are ignored; reduced motion shows the last pose at once; a screen reader plays it with one activation. `qTapCounter` is the tap counting, exported for tests.

## 0.9.1 - 2026-12-16

- `QMascot`: the breathing mascot keeps its size again. In 0.9.0 it could be drawn far larger than its box on Android, covering the screen and the text beside it. The box and the picture now have a fixed width and height, and width limits such as `maxWidth: '100%'` apply to the box.

## 0.9.0 - 2026-12-16

- `QMascot` is alive by default: a slow delicate breath (swell and rise, no more than 2.5%) and a small bounce when tapped, so every pose (welcome, focused, attention, happy, proud) and every 4:3 illustration moves and keeps its expression. Nothing runs with reduced motion, while the new `paused` prop is true (the screen is not in view) or when the app is in the background. New props `animated={false}` (stay still), `paused`, `tapBounce`. `QEmpty` gets `paused` and its illustration moves the same way. Layout style (margins, `alignSelf`, flex) goes to the moving wrapper. Idle poses can still use `QMascotMotion` for the frame animation.

## 0.8.0 - 2026-12-16

- New `QMascotMotion`: a family mascot that moves in the three delicate gestures (Idle breath 900 ms, Blink 180 ms, Happy bounce 520 ms), one at a time: a breath, then a blink, with a rest between; Happy plays when `celebrate` changes or, with `tapHappy`, when the mascot is tapped, and `holdHappy` keeps the still Happy pose after it. It shows the still pose with reduced motion, when `paused` is true or when the app is in the background, and decodes only the frame on screen and the next one. Frames come from `Mascots/motion/<family>`; `node scripts/make-motion.js <family> <folder>` copies only that family's frames into an app and writes the `motion.ts` that lists them.
- `QStepper`: new `roll` prop; the value changes like a `QNumber` (rolls up when it grows, down when it shrinks, no motion with reduced motion). Default unchanged.
- `QButton`: layout style (`flex`, `alignSelf`, margins, `width`, `minWidth`, `maxWidth`, position) now goes to the outer touch area, the box the parent lays out, and the drawn part fills it. Before, `style={{ flex: 1 }}` on a button in a row did nothing, so an app needed a wrapper View. Visual style (colors, padding, shadow) stays on the drawn part. No change for buttons without layout style.
- `QLoadingButton`: new `pressHaptic` and `successHaptic` props (defaults unchanged: medium or light with `soft`, and success), so a routine task can end with a soft haptic.
- `QCheckRow`: new `strikeValue` prop (default `true`). With `false`, a struck row crosses out its title only; the value still fades to ink-muted, so a quantity stays readable after the tick.
- New `QNumber`: a number or short text whose changed characters roll (`mode="slide"`, up when the number grows, down when it shrinks) or cross-fade (`mode="fade"`), the others stay still. Tabular figures, dur-quick, interrupted changes restart from what is on screen, no motion with reduced motion, read once by screen readers.
- Haptics: `qHaptic` drops a duplicate (a haptic within 120 ms of another plays only if it is stronger) and returns whether it played. New `qHapticKinds` and `QHapticTester` (a button per kind, to try the intensities).

## 0.7.0 - 2026-12-15

- New components: `QRadioGroup` (and `QRadio`), `QSlider`, `QSelect` (opens a `QSheet`), `QDialog`, `QProgress`, `QDivider`, `QText` and `QStack`. Each has a README, a preview in the gallery and tests.
- Translatable screen-reader words: `QuieteProvider` takes `strings` (`QStrings`, Italian by default); `QSheet` gets `closeLabel`. No change for apps that pass nothing.
- Accessibility: pressable `QCard` is a button named by its title; `QLoadingButton` reports busy; `QSkeleton` reports busy and hides its rows; tab and segment keep one reader target per item (the drawn copies are hidden); `QSheet` closes on the screen-reader escape gesture; text size is capped inside fixed-height controls (`qScale`); `QToast` may use two lines.
- The fixed colors of the delete button's shadow and the finish wave are `qOverlay` in `theme.tsx`. The finish wave's haze is a little darker (0.5 to 0.6) so its text passes 4.5:1 over the light theme.
- `npm run check` also tests the real color pairs used inside the components.
- Drawn marks keep their 2.25 stroke, now documented next to Lucide's 1.75.

## 0.6.0 - 2026-12-15

- New `QMascot`: shows one pose or illustration from `design-system/assets/Mascots/`.
- `QEmpty`: optional `illustration` and `illustrationWidth` props; calls without them are unchanged.
- The family artwork (poses, empty-state illustrations, icons, motion frames) is in `design-system/assets/Mascots/`. The package ships poses, illustrations and moments; import one image with `quiete/assets/Mascots/<family>/<file>.png`.

## 0.5.4 - 2026-12-15

- Choice controls (chip, check box, check row): no border, a stronger lifted shadow.
- Preview page: one page with every category, a banner and a menu, centered previews.

## 0.5.3 - 2026-12-15

- `QStepper`: new `soft` prop, buttons on the theme tint.

## 0.5.2 - 2026-12-15

- `health` theme more vivid: lighter cards, brighter teal and state colors.

## 0.5.1 - 2026-12-15

- `QLoadingButton`: new `block` prop, full width at rest.

## 0.5.0 - 2026-12-15

- `health` theme is dark: the Fondale palette.

## 0.4.2 - 2026-12-14

- New `health` theme.
- New `QUnfold` move.

## 0.4.1 - 2026-12-14

- MIT license.

## 0.4.0 - 2026-12-10

- The missing controls, with one shared choice style.

## 0.3.1 - 2026-12-10

- Clay inset shadows are drawn on their own layer on Android.

## 0.3.0 - 2026-12-10

- New floating top bar: `QTopBar`, `QTopBarAction` and `qTopBarHeight`.

## 0.2.2 - 2026-12-10

- `QSheet` passes only the page count into its height worklet.

## 0.2.1 - 2026-12-10

- `QHalo`: new `strength` prop.

## 0.2.0 - 2026-12-10

- Haptics, the Page transition and the calm color rule.

## 0.1.0 - 2026-12-10

- First release of the React Native components as the `quiete` package, installed from a Git tag.
