The check is a small clay box for ticking things off: a shopping-list item, a done set, a task. It shares the choice style with the Chip, so every choice control in the app reads the same: raised and `surface` when off, sunken and `accent-soft` when on.

**Structure**: the box is `<button class="q-check" role="checkbox" aria-checked="false" aria-label="…">` with a 18px Lucide check icon (`M20 6 9 17l-5-5`). It is 28×28 with `radius-sm`, and its hit area reaches 44px. On: `aria-checked="true"` (or the class `is-on`). The tick appears with opacity 0→1 and scale 0.4→1 in `dur-base` · `ease-settle`, in `accent-ink`.

**Check row** (`q-checkrow`): a list row with a check, a title and, optionally, a value and a trailing element. The row is a container (`min-height` 56px, a 1px `line` divider at the bottom, none on the last row, class `is-last` or `:last-child`). Inside, `q-checkrow__main` is the button (`role="checkbox"`, `aria-checked`): the whole row is the target. It holds a `q-check` (as a `span`, the button is the main one), `q-checkrow__text` with `q-checkrow__title` (`body`, weight 600) and an optional `q-checkrow__meta` (`caption`, `ink-muted`), and an optional `q-checkrow__value` on the right (`callout`, weight 700, tabular). A trailing element (for example an Icon button) goes after the main button, inside `q-checkrow`. Pressed, the row squashes to 0.99×0.97.

**Strike** (`q-strike`): a 2px line in the text color drawn left to right across the title and the value, at 55% of the text height, in `dur-slow` · `ease-soft`, while the text turns `ink-muted`. Add `q-checkrow--strike` to the row to use it (a shopping list: ticked = bought). Without it the text keeps its color; mute it yourself when the screen needs it (a pantry list in Pasti e spesa: ticked = missing, so the rows that are *not* ticked are muted). Native: `muted` sets it, and it defaults to on when the row is struck. `strikeValue={false}` keeps the line off the value (a quantity) while it still fades. `q-strike` also works on any inline text; add `is-on` to draw the line.

**Choice style**: the box shares one definition with the Chip in `bundle.css`: background `surface` with no border when off; `accent-soft` when on; `shadow-clay-lift` when off, `shadow-clay-pressed` when on; `ink` when off, `accent-ink` when on. Disabled: opacity 0.4, no shadow, no touches. On native, the helper `qChoice(c, on)` returns `{ box, clay, ink }` and QChip and QCheck both read it.

**What you provide**: the label (also the `aria-label` of the box), the state, what the tick means in the screen, and `q-checkrow--strike` if the done items should be struck through.

**States**
- normal: the choice style, off: a 28px box on `surface`, no border, raised with `shadow-clay-lift`, no tick.
- on: the choice style, on: `accent-soft`, sunken, with the `accent-ink` tick scaled in; in a row the text mutes, or is struck through with `--strike`.
- pressed: the box squashes to 0.94; the row squashes to 0.99×0.97.
- disabled: opacity 0.4, no shadow, no touches (`:disabled` or `aria-disabled="true"`).
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use the whole row as the target on lists, so the thumb never has to aim at the 28px box.
- Pick strike or mute by what the tick means: strike when the item is done, mute when it only changes status.

**Don't**
- Use it for an immediate setting: that is the Switch.
- Use it as a filter: that is the Chip.

**React Native**: `<QCheck on={on} />` (just the box) and `<QCheckRow title="Latte" meta="Burrito" value="1 l" on={on} strike strikeValue={false} muted={…} onPress={toggle} trailing={…} last disabled />` in `native/Check.tsx`. `qChoice(c, on)` returns `{ box, clay, ink }`, the shared source of the choice look, also read by QChip.
