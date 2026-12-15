The select chooses one value from a longer list. It looks like a text field, flat, with a chevron, because it is a place where you give a value; the list opens in a sheet on native (a thumb reaches it more easily than a dropdown) and as the system's own list on the web.

**Structure**: `q-select` containing `q-select__label` (the name, above the box) and `q-select__box` with a real `<select class="q-select__input" required>`; a first `<option value="" disabled selected hidden>` is the placeholder (it turns `ink-muted` while invalid). An error: `q-select--error` on the root and a `q-select__error` line below.

**What you provide**: the label, the options (seven or more; fewer fit the Radio or the Segment), the placeholder, and the error text if any.

**States**
- normal: a 48px box with a 1.5px `line-field` border, the chosen value in `ink` and a chevron.
- on: the border is `focus` while the list is open (web: while it has focus).
- pressed: the box dims a little while the finger is down (native).
- disabled: opacity 0.4, no touches.
- focus: the border turns `focus`, as in the Text field; on top of it the global focus ring is not used.
- error: the label and the border turn `danger` and the error text appears below.
- loading: none: load the options before showing it.
- empty: the placeholder in `ink-muted`.

**Do**
- Use it for long lists with one answer: a country, an exercise, a recipe's category.
- Give it a placeholder that says what to do ("Scegli un esercizio").

**Don't**
- Don't use it for two to six options that fit on screen: use the Radio or the Chip.
- Don't use it for several choices: that is a list of Checks in a Sheet.

**React Native**: `<QSelect label="Esercizio" options={[{ value: 'squat', label: 'Squat' }, …]} value={v} onChange={setV} placeholder="Scegli" error={msg} />`. Opens a QSheet whose rows are a QRadioGroup, and closes it when you choose. In `native/Select.tsx`.
