The delete button asks for confirmation without a dialog: the first tap slides it aside, turns it dark and makes it read "Confirm", while a round close button melts out of its side.

**Structure**: `q-melt` containing, in this order, `q-melt__main` (a button with two spans: "Delete" and "Confirm"), `q-melt__close` (a button with an X icon and `aria-label="Cancel"`) and `q-melt__goo` (`aria-hidden`, with `<i class="q-melt__pill">` and `<i class="q-melt__dot">`). The goo layer draws the two shapes; the SVG filter that joins them like soft clay is added once by `Quiete.melt()`.

**Use**: `Quiete.mount()` wires it; listen to the `q-confirm` event on `.q-melt` (or call `Quiete.melt(el, onConfirm)`). Escape or the X disarms it. Add `is-gone` to let it leave with the exit animation.

**Motion: the Melt.** The pill slides half a step to the side and its color goes from `surface` to `ink` in `dur-base`; the dark circle grows out of its end and pulls away with `ease-settle` (`dur-slow`), stretching a short clay bridge that snaps. The labels swap with the Breath: "Delete" rises away blurred, "Confirm" rises into focus.

**What you provide**: the two labels in the app's language and what happens on confirm.

**Do**
- Use it for deletions that cannot be undone from a toast.
- After confirming, show a toast with what was deleted.

**Don't**
- Don't use it for actions that are easy to undo: delete directly and offer "Undo" in the toast.
- Don't put two armed delete buttons on the same screen.

**Flutter**: `QMeltDelete(label: 'Elimina', confirmLabel: 'Conferma', onConfirm: remove)`.
