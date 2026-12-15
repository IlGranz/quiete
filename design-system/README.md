Quiete is the common base of all my apps: same shapes, same rhythm, same animations. **Color, on the other hand, changes from app to app**: each app picks one theme (Recipes, Gym · Yellow, Gym · Blue, or a new one) and keeps it fixed, with no light/dark mode.

That way two different apps feel like siblings even when one is oat and sage and the other is black and yellow: you recognise them by how they move and feel, not by their color.

## Principles

1. **Calm first.** Plenty of space, few elements per screen, one strong color. If a screen feels full, remove something.
2. **Everything is made of clay.** Buttons, cards, chips and bars are soft and puffy (claymorphism): an outer shadow, an inner light at the top, an inner shade at the bottom. They squash when you touch them. Text fields are the exception: they stay flat and clean.
3. **Color belongs to the app, shape belongs to the brand.** Type, radii, spacing, shadows and animations are identical everywhere. Only the color token values change.
4. **Calm color.** One strong color, never a loud one: no color is too saturated or aggressive (see **Color**).
5. **Soft motion with character.** Every animation settles gently (`ease-soft`) and starts from the user's gesture: the finger, the button, the tapped card. No decorative motion that runs on its own.
6. **You feel it in your hand.** Nearly every touch answers with a short vibration, softer or stronger by what it means (see **Haptics**).
7. **Numbers are the heroes.** Weight, minutes, servings: large, in `number-xl`, with tabular figures.

## Voice and copy

The apps are written in Italian. The rules below apply to that Italian copy; the examples are quoted as they appear in the apps.

- Address the user informally (*tu*), with short sentences: "Salva la ricetta", not "Clicca qui per salvare la ricetta".
- Buttons start with a **verb**: "Aggiungi alla spesa", "Inizia l'allenamento", "Annulla".
- Sentence case only, titles included ("Lista della spesa", not "Lista Della Spesa"). All caps only in the `label` style.
- No emoji in the interface. Celebrations are done by animation, not by faces.
- Human, useful errors: "Non riesco a salvare: controlla la connessione e riprova", not "Errore 500".
- Kind empty states with an action: "Nessuna ricetta ancora. Aggiungi la prima".

## Color

Every app uses **the same token names** with its own theme values. In code you set the theme once (`data-theme="recipes"` on the `<html>` element, or `<QuieteProvider theme="recipes">` in React Native) and never change it.

- Screen background `bg`; cards, lists and text fields on `surface`; sheets, modals and toasts on `surface-raised`; switch tracks and wells on `surface-sunken`.
- Text in `ink`; secondary text in `ink-muted`. `ink-faint` only for disabled states.
- `accent` is the app color: **at most one filled element per screen** (the primary button or a switch that is on). Text on the accent is always `on-accent`, never hard-coded white: in the dark themes the accent is light and the text on it is dark.
- For text and icons in the app color use `accent-ink`; for a soft background (selected chip, active tab) use `accent-soft`.
- Pastel card tints: `tint-warm`, `tint-cool` and `accent-soft`, at most three per screen. Put `ink`, `ink-muted` or `accent-ink` on them.
- `success`, `warning` and `danger` only for states, always with an icon or a word: color alone is not enough.
- Dividers in `line`. Text fields have a 1.5px `line-field` border, as in the Pasti e spesa app. Other controls with a border (the switch when off) use `line-strong`.
- **Calm, never aggressive.** No color is fully saturated: every color token, accents and status colors included, has OKLCH chroma **at most 0.15** and **at most 85%** of the highest chroma sRGB can show at the same lightness and hue (near-neutrals under 0.03 always pass). Bright is fine (the Gym yellow is bright); neon is not. `node scripts/check-colors.js` checks every theme against this and against the contrast rules below.
- The `palette-*` tokens are for graphics, app icons and brand material. On screens always use the semantic tokens.
- Every text/background pair named in the token notes reaches at least 4.5:1 in all three themes; control borders and the focus ring reach at least 3:1. The one deliberate exception is `line-field` (see the Field guidelines).

To create the theme of a new app, follow the **App themes** section.

## Typography

One typeface for everything: **Manrope** (Google Fonts), weights 400 to 800. It is soft and round yet precise, and its figures are nice and large.

- At most one `display` per screen. Page titles in `title-1`, sections in `title-2`, cards and rows in `headline`.
- Running text in `body` (16px, never smaller on mobile); buttons and fields in `callout`; metadata in `caption`.
- `label` (uppercase, letter-spaced) only to label groups ("TODAY", "BREAKFAST").
- Important numbers in `number-xl` or `number-md` with `font-variant-numeric: tabular-nums`, so they don't jump when they change.
- Titles in `ink`; never titles in the accent color.

## Space, shape and material

- 4px grid. Screen side margin `space-4`; card padding `space-4` × `space-5`; between rows `space-3`; between blocks `space-5`; between sections `space-6`.
- Generous radii: cards `radius-lg`, fields `radius-md`, sheets and modals `radius-xl`, primary buttons and chips `radius-full`.
- Separate things with space before lines. When a line is needed, use a 1px `line`.
- Depth comes only from the clay shadows:
  - `shadow-clay` for raised objects (cards, soft button, navigation bar, toast);
  - `shadow-clay-sm` for small ones (chips, the switch thumb, small buttons);
  - `shadow-clay-accent` only on objects filled with `accent`;
  - `shadow-clay-pressed` for whatever is pressed or recessed (a chip when on, the switch track, the active tab);
  - `shadow-float` for bottom sheets.
- Leave at least `space-4` between two raised objects, so their shadows don't touch.
- The dark themes are clay too: the inner light is barely there and the shadows are deeper.
- Minimum touch target 44×44px, even when the drawn element is smaller.

## Motion

Animations are Quiete's strongest signature: a whole section, **Motion**, describes the brand moves with exact values. In short:

- Durations `dur-instant` → `dur-gentle`, curves `ease-soft` (default), `ease-glide`, `ease-settle`, `ease-exit`.
- Elements enter with the **Breath** (they rise 12px, come into focus and fade in), staggered by `stagger`.
- A card never jumps when its content changes: every part that can appear, disappear or change height (a status line, a result, a hint, an error, a button) opens and closes with the **Unfold**, and takes no room while hidden.
- Everything you can touch reacts with the **Press**: it squashes like clay and puffs back up with `ease-settle`.
- Changing page or screen always animates, with the **Page** move: the new page rises a little and fades in, the old one leaves faster.
- With "reduce motion" on, only fades remain.

## Haptics

Nearly every interaction gives a short vibration, chosen by what the touch means, not by the size of the control. The components play them by themselves; in app code use `useQ().haptic(kind)` in React Native or `Quiete.haptic(kind)` on the web.

| Kind | When | Examples |
| --- | --- | --- |
| `selection` | The selection moves | Segment, tab bar, a sheet page swiped into view |
| `light` | A small control | Chip, switch, tappable card, soft and ghost buttons, Cancel, closing a sheet |
| `medium` | A primary or weighty action | Primary and danger buttons, the add button, the loading button's tap, arming a delete, the theme switch |
| `heavy` | Rare, physical moments | A drag that snaps into place |
| `success` | An action went well | Loading button done, the Finish wave |
| `warning` | Something is gone for good | Delete confirmed |
| `error` | An action failed | Loading button failed |

- A haptic follows a completed tap (the finger lifted on the control), never a touch that turns into a scroll. **Scrolling, typing and animations that run on their own never vibrate**, and neither do disabled controls.
- One haptic per gesture. An outcome (`success`, `error`) may follow its tap once the work is done.
- Haptics follow the system setting, and every app offers a switch to turn them off (`<QuieteProvider haptics={false}>`, `Quiete.haptics = false`). Reduced motion does not turn them off: it is a separate need.
- Screen readers and text size (React Native): the words Quiete says itself (close, loading, back, add, delete, confirm, cancel, the − and + of a stepper) are Italian by default and are translated once with `<QuieteProvider strings={{ close: 'Close', … }}>` (`QStrings`); a prop such as `closeLabel` or `backLabel` still wins for one component. Text follows the system text size everywhere; inside controls of fixed height (buttons, tabs, top bar, badge, floating field label) it grows up to `qScale.control` (1.3) or `qScale.tight` (1.15) so the control keeps its shape.
- On the web only Android browsers vibrate (`navigator.vibrate`); iOS Safari and desktops stay still, which is fine.

## States and focus

- Pressed: squashed (scale 1.02 × 0.94) with `shadow-clay-pressed`, in `dur-instant`. Disabled: opacity 0.4, no shadow, no animation.
- Keyboard focus: a solid 3px `focus` ring, 2px away from the element, following the element's corner radius.
- Loading: a skeleton on `surface-sunken` with a slow wave, not a spinner, when the shape of the content is already known. Otherwise the Breathe particle loader; inside the loading button it takes the place of a spinner, for the action that was just tapped.

## Iconography

- Use **Lucide** (lucide.dev; also `lucide-react-native`): 1.75px stroke, rounded joins, 24px (20px inside buttons and chips).
- The few marks Quiete draws itself in React Native (check, plus, minus, close, alert) use a 2.25px stroke on the 24px grid, a little heavier so they stay clear at 16 to 20px; its one full icon (the toast's check circle) is 1.75 like Lucide.
- Icons take the color of the nearby text (`ink`, `ink-muted`, `on-accent`, `accent-ink`).
- No emoji as icons, no filled icons mixed with stroke icons.
- The brand has no logo yet: each app's name is set in Manrope 800 in `ink`.

## Components

The base components (Button, Card, Field, Chip, Switch, TabBar, TopBar, Toast) and the motion components (LoadingButton, DeleteButton, Segment, BottomSheet, BlurStack, FinishWave, Halo, Breathe, ThemeSwitch) each have a live preview and usage guidelines. The CSS classes live in `project/components/bundle.css` and the behaviors in `project/components/bundle.js`, ready to copy; the React Native versions are in `project/assets/Code/native/`, one file per component, all exported by `quiete_native.tsx` (the Flutter ones in `quiete_theme.dart` and `quiete_widgets.dart` are frozen), see **Code**.
