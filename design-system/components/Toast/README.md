The toast confirms an action that was just done, offers a way to undo it, and disappears on its own.

**Structure**: `q-toast` (`role="status"`) with `q-toast__icon` (22px Lucide, usually `circle-check` in `success`), `q-toast__text` and an optional `q-btn--ghost q-btn--sm` button ("Undo"). Background `surface-raised`, shadows `shadow-clay` and `shadow-float`, radius `radius-lg`.

**Motion**: it enters rising 24px, from blurred to sharp, in `dur-slow` · `ease-settle` (it puffs up for a moment before settling); after about 2.5 seconds it leaves with `q-exit` (`dur-base` · `ease-exit`).

**What you provide**: a short sentence in the past tense, the undo action if there is one.

**States**
- normal: a clay pill with the message and an optional action.
- on: none: it has no on/off state.
- pressed: the optional action is a ghost button: it squashes to 0.97.
- disabled: none: a toast is shown or hidden.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only. (the action).
- error: none: an error uses the same toast, with the wording kind and clear.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Place it at the bottom, above the navigation bar, with a `space-4` margin.
- One at a time: a new one replaces the old one.

**Don't**
- Important errors in a toast that disappears: those stay on the screen until they are resolved.
- More than one line of text.

**React Native**: `<QToast message={text} actionLabel="Undo" onAction={undo} onHide={() => setText(null)} />` in `quiete_native.tsx` (a message shows it, it leaves by itself after about 2.5 seconds).
