The text field is the one from the Pasti e spesa app: the label sits inside the field and, on focus or once there is text, rises letter by letter and stops on the border, cutting it.

The field is transparent with a soft 1.5px `line-field` border, `radius-md` corners (12px), 44px tall. It is the only element that is not made of clay: it stays flat and clean, so it is immediately clear where you type.

**Structure**: `q-field` (container, ideally a `<label>`) containing, in this order:
- `q-field__input`: an `<input>` or a `<textarea>` (at least 140px tall, grows vertically), 11px × 12px padding, `body` text. It needs a `placeholder` (a single space is enough) so CSS can tell when it is empty;
- `q-field__label`: the field's name, `body` size in `ink-muted` while it sits inside;
- `q-field__help`, optional: 13px in `ink-muted`, 6px below.

`Quiete.field()` in `bundle.js` (run by `Quiete.mount()`) splits the label into letters; without the script the label rises in one piece.

**Motion: the Rise.** Each letter moves up 22px and shrinks from 16px to 13px in `dur-letter` (260ms) · `ease-soft`; letter *n* starts *n* × (260ms ÷ letters) later, 35ms apart at most, so the word lifts like a small wave. On blur with an empty field the letters drop back. The placeholder fades in only once the label is out of the way. With reduced motion all letters move together.

**Ground.** The letters carry the color of the surface behind the field, so they cut the border cleanly. It comes from `--q-ground`: `bg` by default, already set by `q-card` and its tints and by the bottom sheet. Set it yourself on any other surface: `style="--q-ground: var(--surface-raised)"`.

**States**
- normal: a flat field (no clay) with the label inside.
- on: none: it has no on/off state.
- pressed: none: a field does not squash.
- disabled: none: fields stay editable; show a value you cannot change as plain text.
- focus: the border and the raised label take the theme colors (`focus` for the border, `accent-ink` for the label), as in the app; there is no outer ring.
- error: `is-error` on the container. Border, label and the `q-field__help` message turn `danger`.
- loading: none: it never waits for anything.
- empty: the label sits inside the field while it has no text.

**What you provide**: a short label (it is also the input's accessible name), a placeholder with an example, a help or error text, the right `inputmode` (`decimal` for weights, `numeric` for reps).

**Do**
- Write error messages that say how to fix the problem: "Enter a weight greater than zero".
- Use `q-num` for numbers so the digits stay aligned.
- Keep labels short (one to three words): they have to fit on the border.

**Don't**
- Don't use the placeholder as the label: it is only an example.
- Don't signal an error with color alone: there is always text.

**React Native**: `<QField label="Weight (kg)" value={w} onChangeText={setW} keyboardType="decimal-pad" />` in `quiete_native.tsx`. Inside `QCard` and `QSheet` the label already cuts the border with their color; on any other surface wrap it in `<QGround color={c.surface}>`.

**Flutter** (frozen, no longer updated): `QField(label: 'Opening greeting', hint: 'Hi mum! Here is the list:')` in `quiete_widgets.dart`; wrap card contents in `QGround(color: c.surface, child: …)` so the label cuts the border with the card color.

**Credits**: floating label after Uiverse.io by alexruix ([slippery-snail-18](https://uiverse.io/alexruix/slippery-snail-18)), letter-by-letter rise after Uiverse.io by AbanoubMagdy1 ([afraid-yak-99](https://uiverse.io/AbanoubMagdy1/afraid-yak-99)), both MIT License, as in the Pasti e spesa app.

**Accessibility**: the `line-field` border is deliberately faint (about 1.4:1, as in Pasti e spesa), below the 3:1 recommended for control borders. The field is still recognisable by its label. If it ever needs more emphasis, use `line-strong` as the border.
