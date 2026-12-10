The switch turns a setting on and off immediately, without a Save button.

**Structure**: `<button class="q-switch" role="switch" aria-checked="true|false" aria-label="…">`. The track is recessed (`shadow-clay-pressed`): `surface-sunken` with a thin `line-strong` outline when off, `accent` when on. The thumb is a small clay button in `surface-raised` with `shadow-clay-sm`.

**Disabled**: `:disabled` or `aria-disabled="true"`: opacity 0.4, no shadow, no touches. The switch is 34px tall; an invisible `::before` makes the hit area 44px.

**Motion**: while the finger presses, the thumb stretches (from 26 to 32px) as if it were being pulled; on release it slides and settles with `ease-settle` in `dur-base`.

**What you provide**: the label (in the row, on the left) and the same text as `aria-label`, the state, the immediate effect.

**States**
- normal: off: recessed `surface-sunken` track with a `line-strong` outline, thumb on the left.
- on: `accent` track, thumb on the right.
- pressed: the thumb stretches from 26 to 32px under the finger.
- disabled: opacity 0.4, no shadow on the thumb, no touches (`:disabled` or `aria-disabled="true"`).
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Place it on the right of a list row at least 56px tall; the whole row can be tappable.

**Don't**
- Use it for choices that need confirmation: those need a button.

**React Native**: `<QSwitch value={on} onValueChange={setOn} label="Rest timer sound" />` in `quiete_native.tsx`.
