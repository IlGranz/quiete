The text field is the one from the Pasti e spesa app: label above in `ink`, `surface` background, soft 1.5px `line-field` border, `radius-md` corners (12px), 44px tall.

It is the only element that is not made of clay: it stays flat and clean, so it is immediately clear where you type.

**Structure**: `q-field` (container, ideally a `<label>`) containing:
- `q-field__label`: 14px, weight 500, `ink`, 4px above the field;
- `q-field__input`: an `<input>` or a `<textarea>` (the textarea is at least 140px tall and grows vertically), 11px × 12px padding, `body` text;
- `q-field__help`, optional: 13px in `ink-muted`, 6px below.

**States**
- Keyboard focus: a solid 3px `focus` ring, 2px away.
- Error: `is-error` on the container. The border turns `danger` and so does the message in `q-field__help`.

**What you provide**: a short label, a placeholder with an example, a help or error text, the right `inputmode` (`decimal` for weights, `numeric` for reps).

**Do**
- Write error messages that say how to fix the problem: "Enter a weight greater than zero".
- Use `q-num` for numbers so the digits stay aligned.

**Don't**
- Don't put the label inside the field instead of the placeholder: it disappears while you type.
- Don't signal an error with color alone: there is always text.

**Accessibility**: the `line-field` border is deliberately faint (about 1.4:1, as in Pasti e spesa), below the 3:1 recommended for control borders. The field is still recognisable by its label and background. If it ever needs more emphasis, use `line-strong` as the border.
