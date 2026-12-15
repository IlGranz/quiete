The delete button asks for confirmation without a dialog: at rest a plain danger pill; the first tap slides it left, turns it dark and makes it read "Confirm", while a round close button melts out of its right end and comes clean away.

**Structure**: `q-melt` containing, in this order, `q-melt__main` (a button with two spans: "Delete" and "Confirm"), `q-melt__close` (a button with an X icon and `aria-label="Cancel"`) and `q-melt__goo` (`aria-hidden`, with `<i class="q-melt__dot">` then `<i class="q-melt__pill">`, so the dot starts hidden under the pill). The goo layer draws the two shapes; the SVG filter `#q-goo`, added once by `Quiete.melt()`, makes the bridge with a blur and a steep alpha threshold (about a 1px edge) and lays the crisp shapes back on top, so the outline never goes soft or grey.

**Use**: `Quiete.mount()` wires it; listen to the `q-confirm` event on `.q-melt` (or call `Quiete.melt(el, onConfirm)`). Escape or the X disarms it. Add `is-gone` to let it leave with the exit animation.

**Motion: the Melt.** The pill (`danger`, text in `bg`) slides half a step left with `ease-settle` (`dur-slow`) and turns `ink` in 300ms. The dark circle starts under the middle of the pill, slides out of its right end and stops 16px away: while they touch they share a gooey bridge, whose neck thins to nothing as they part, so they separate cleanly. A press shrinks only the shape under the finger to 0.95; a tap mid-animation reverses from where it is. The labels swap with the Breath: "Delete" rises away blurred, "Confirm" rises into focus.

**Credits**: inspired by the "delete button" demo by Enzo Manuel Mangano (reactiive.io); the code here is written from scratch.

**What you provide**: the two labels in the app's language and what happens on confirm.

**States**
- normal: a plain danger pill reading "Delete".
- on: waiting for the confirmation: the pill slid left, dark, reading "Confirm", with the round close button beside it.
- pressed: the Press squash.
- disabled: none: a delete that cannot happen should not be shown.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use it for deletions that cannot be undone from a toast.
- After confirming, show a toast with what was deleted.

**Don't**
- Don't use it for actions that are easy to undo: delete directly and offer "Undo" in the toast.
- Don't put two armed delete buttons on the same screen.

**React Native**: `<QDeleteButton label="Elimina" confirmLabel="Conferma" onConfirm={remove} />` in `native/DeleteButton.tsx`; Skia draws the pill, the dot and the metaball bridge.

**Flutter** (frozen, no longer updated): `QMeltDelete(label: 'Elimina', confirmLabel: 'Conferma', onConfirm: remove)`; a `CustomPainter` draws the pill, the dot and a metaball bridge as one shape.
