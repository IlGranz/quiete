A number (or a short text such as a time) whose changed characters animate while the others stay still. Figures are tabular, so the width never changes and nothing around it moves.

**Structure**: `<span class="q-number">` with one `<span class="q-number__digit">` per character. A changed character gets `q-number__digit--up` (the number grew), `--down` (it shrank) or `--fade` (a date that updates).

**What you provide**: the value, and for text the format. Native: `mode="slide"` for counters (the digit rolls in the direction of the change), `mode="fade"` for a date.

**States**
- normal: tabular figures; a changed character moves in over dur-quick (180 ms).
- on: none: it has no selected state.
- pressed: none: it is not touchable.
- disabled: none: it is not interactive.
- focus: none: it never takes focus.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: an empty text draws nothing.

**Do**
- Use it for values that change often and that the person is watching: items left, a record, the last update.
- Let it change on its own: each change restarts the move from what is on screen, so quick taps (10, 9, 8) never queue up.

**Don't**
- Don't animate a number that changes only when a screen opens.
- Don't use `fade` for a counter or `slide` for a date: the first has a direction, the second has none.

**React Native**: `<QNumber value={n} />`, `mode="fade"`, `format={(v) => …}`, `duration` (ms, 0 for none) in `native/Number.tsx`. With reduced motion it only changes. A screen reader reads the whole text once, not digit by digit.
