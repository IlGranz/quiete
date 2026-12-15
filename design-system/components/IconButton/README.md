The icon button is a 44px clay circle with one icon: add, remove, close. For an action that needs a word, use the Button.

**Structure**: `<button class="q-iconbtn" aria-label="Aggiungi burrito">` with a 20px Lucide icon. `surface` background, `shadow-clay-sm`, icon in `ink` (set `color` to change it: `accent-ink` for the main action of a row). The variant `q-iconbtn--flat` has no fill and no shadow: for a remove × inside a row.

**Motion**: pressed, it squashes to 0.94×0.94 and the shadow turns inward (the Press).

**What you provide**: the icon, the `aria-label` (always: there is no visible text), the action.

**States**
- normal: a 44px clay circle on `surface` with a 20px icon.
- on: none: it fires an action; for a toggle use the Chip, the Check or the Switch.
- pressed: squashes to 0.94 and the shadow turns inward.
- disabled: opacity 0.4, no shadow, no touches (`:disabled` or `aria-disabled="true"`).
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Give every one an `aria-label`: the icon alone says nothing to a screen reader.
- Use `--flat` for a remove × inside a row, so it does not compete with the row.

**Don't**
- Use it for an action that needs a word: that is the Button.

**React Native**: `<QIconButton icon="plus" label="Aggiungi burrito" onPress={…} color={c.accentInk} flat disabled />` in `native/IconButton.tsx`. `icon` is `'plus' | 'minus' | 'close' | 'check'` or `(color, size) => node`.
