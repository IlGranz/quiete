The Quiete button is a 52px clay pill: puffy at rest, it squashes and its shadow moves inside when you press it.

**Variants** (class `q-btn` plus one of these):

- `q-btn--primary`: filled with `accent`, text in `on-accent`, colored shadow `shadow-clay-accent`. **One per screen**, for the main action.
- `q-btn--soft`: `surface` background with `shadow-clay`, text in `ink`. For important secondary actions.
- `q-btn--ghost`: text only in `accent-ink`, not raised. For Cancel, Back and minor actions.
- `q-btn--danger`: raised `surface` background, text in `danger`. Only for destructive actions, always with a confirmation.
- Modifiers: `q-btn--sm` (40px, inside cards and lists, with `shadow-clay-sm`) and `q-btn--block` (full width, at the bottom of forms).

**Press**: while the finger is down the button squashes (scale 1.02 × 0.94) and takes `shadow-clay-pressed` in `dur-instant`. On release it puffs back up with `ease-settle`.

**Small**: `q-btn--sm` is 40px tall; an invisible `::after` makes the hit area 44px.

**What you provide**: the label, starting with a verb ("Save", "Start workout"); an optional 20px Lucide icon before the label; `disabled` when the button is not available.

**States**
- normal: raised clay (`shadow-clay`; small: `shadow-clay-sm`), 52px tall (small: 40px).
- on: none: it has no on/off state.
- pressed: squashes to 1.02×0.94 and the shadow turns inward (the Press).
- disabled: opacity 0.4, no shadow, no touches (`:disabled` or `aria-disabled="true"`).
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: errors show in the Loading button or a Toast, not in the plain button.
- loading: none: see Loading button.
- empty: none: it has nothing to be empty of.

**Do**
- Put the primary button at the bottom, within thumb reach, often with `q-btn--block`.
- Leave at least `space-4` around raised buttons so their shadow can breathe.
- Keep the label on one line.

**Don't**
- Two primary buttons side by side: the second becomes `soft` or `ghost`.
- Icon-only buttons without an `aria-label`.
- Hard-coded white text on the accent: always use `on-accent`.

**React Native**: `<QButton label="Start workout" onPress={start} />` in `quiete_native.tsx`; `variant` is `primary` (default), `soft`, `ghost` or `danger`, plus `small` and `block`.

**Flutter** (frozen, no longer updated): `FilledButton` with `QTheme` applied already has the shape, height and colors. Wrap it in `QPressable` for the Press and in `QClay` for the shadow.
