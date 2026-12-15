# Changelog

All notable changes to the React Native package. Each version is a Git tag (`vX.Y.Z`) that the apps install with `npm i github:IlGranz/quiete#vX.Y.Z`. The newest version comes first, and `npm run check` fails when it differs from `version` in `package.json`.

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
