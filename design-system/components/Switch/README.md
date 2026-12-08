The switch turns a setting on and off immediately, without a Save button.

**Structure**: `<button class="q-switch" role="switch" aria-checked="true|false" aria-label="…">`. The track is recessed (`shadow-clay-pressed`): `surface-sunken` with a thin `line-strong` outline when off, `accent` when on. The thumb is a small clay button in `surface-raised` with `shadow-clay-sm`.

**Motion**: while the finger presses, the thumb stretches (from 26 to 32px) as if it were being pulled; on release it slides and settles with `ease-settle` in `dur-base`.

**What you provide**: the label (in the row, on the left) and the same text as `aria-label`, the state, the immediate effect.

**Do**
- Place it on the right of a list row at least 56px tall; the whole row can be tappable.

**Don't**
- Use it for choices that need confirmation: those need a button.

**React Native**: `<QSwitch value={on} onValueChange={setOn} label="Rest timer sound" />` in `quiete_native.tsx`.
