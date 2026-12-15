The loading button shows the whole life of an action in one place: its label shrinks into a clay circle with a small breathing particle cloud (the Breathe loader), then a check (done) or an alert (error) with a short status line, and after 1.5 seconds it grows back.

**Structure**: a normal button (`q-btn q-btn--primary` or `q-btn--soft`) with `q-morph`, containing `q-morph__label` and `q-morph__icon` with an empty `<span class="q-morph__breathe">` (the loading cloud; an older `q-morph__spin` svg is swapped for it automatically) and two SVGs, `q-morph__ok` (check) and `q-morph__err` (alert). Right after it, an optional `<p class="q-morph-status" aria-live="polite">`.

**Use**: `Quiete.morph(button, {done: 'Saved', error: 'No connection, try again'}).run(task)` where `task` returns a Promise; resolved means done, rejected means error (an `Error` message overrides the error text).

**Motion: the Morph.** The pill narrows to a 52px circle in `dur-slow` · `ease-glide` while the label blurs and fades; a small Breathe cloud (44px, about 150 particles, turning 4.5 times faster than the calm default) fades in and breathes while the task runs; it stops drawing as soon as the button leaves the loading state. The check or alert draws itself with `ease-settle`. On error the button turns into a `surface` circle with `danger` ink. Back to idle the label comes into focus again.

**What you provide**: a verb label, the task, short done and error texts.

**States**
- normal: a button that shows its label.
- on: none: after a success the button shows "done", which is the loading cycle (see loading).
- pressed: the Press squash, then the Morph starts.
- disabled: none: while it works it ignores touches (`pointer-events: none`), there is no separate disabled look.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: an alert icon in `danger` with a status line under it, then the button grows back after 1.5 seconds.
- loading: the label shrinks into a clay circle with the Breathe particle cloud, then a check on success.
- empty: none: it has nothing to be empty of.

**Do**
- Use it for actions that take between half a second and a few seconds (saving, syncing, sending).
- Keep the status line to a few words; it disappears with the button's return.
- Let the status line take no room while it is empty: it opens with the Unfold (its room grows while it slides down `space-2`), so the card around the button grows smoothly and has no empty strip under the button at rest. Do the same for a progress line you show under it: wrap it in `QUnfold`.

**Don't**
- Don't use it for loading a whole screen whose shape you know: use the skeleton.
- Don't block the rest of the screen while it runs.

**React Native**: `<QLoadingButton label="Save workout" doneText="Saved" onPress={save} />` in `native/LoadingButton.tsx` (`onPress` returns a Promise). Haptics: `pressHaptic` and `successHaptic` (a `QHaptic` or `null`; default medium, light with `soft`, and success); use `successHaptic="light"` for a routine task such as a sync.

**Flutter** (frozen, no longer updated): `QMorphButton(label: 'Save workout', doneText: 'Saved', onPressed: save)`.
