The radio picks one option among a few that are all visible at once. It shares the choice style with the Chip and the Check, round: raised on `surface` when off, sunken on `accent-soft` with an `accent-ink` dot when on.

**Structure**: `<div role="radiogroup" aria-label="…">` containing `q-radiorow` labels. Each row holds a real `input type="radio"` (invisible, covering the whole row, so the browser gives arrow keys, one tab stop and form values), the 28px `q-radio` mark and `q-radiorow__text` with an optional `q-radiorow__meta`. The row is at least 56px tall and draws a 1px `line` divider, none on the last row.

**Motion.** The dot scales from 0.3 to 1 with opacity in `dur-base` · `ease-settle`; the box changes shadow and fill in `dur-slow` · `ease-soft`. Pressed, the mark sinks to 0.94.

**What you provide**: the group's name, two to six options (more belong in a Select), the chosen value, and what each option means in one line (`meta`, optional).

**States**
- normal: the choice style, off: a round 28px mark on `surface`, raised with `shadow-clay-lift`.
- on: sunken, `accent-soft`, with the `accent-ink` dot scaled in.
- pressed: the mark squashes to 0.94.
- disabled: opacity 0.4, no shadow, no touches; a single option can be disabled.
- focus: the global focus ring (3px `focus`, 2px offset) around the mark, for keyboard focus only.
- error: none: show the problem next to the group, in text.
- loading: none: it never waits for anything.
- empty: none: a group with no options is not shown.

**Do**
- Use it for one choice that decides something: a plan, a unit, a time slot.
- Keep one option chosen as soon as a default makes sense.

**Don't**
- Don't use it to toggle one setting: that is the Switch.
- Don't use it for several choices: that is the Chip or the Check.
- Don't use it for seven options or more: that is the Select.

**React Native**: `<QRadioGroup label="Unità" value={u} onChange={setU} options={[{ value: 'g', label: 'Grammi' }, { value: 'oz', label: 'Once', meta: 'Per le ricette americane' }]} />`; `QRadio` is only the mark. Roles `radiogroup` and `radio`, with the checked state. In `native/Radio.tsx`.
