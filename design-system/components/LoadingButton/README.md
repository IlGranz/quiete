The loading button shows the whole life of an action in one place: its label shrinks into a clay circle with a spinner, then a check (done) or an alert (error) with a short status line, and after 1.5 seconds it grows back.

**Structure**: a normal button (`q-btn q-btn--primary` or `q-btn--soft`) with `q-morph`, containing `q-morph__label` and `q-morph__icon` with three SVGs: `q-morph__spin` (a circle), `q-morph__ok` (check) and `q-morph__err` (alert). Right after it, an optional `<p class="q-morph-status" aria-live="polite">`.

**Use**: `Quiete.morph(button, {done: 'Saved', error: 'No connection, try again'}).run(task)` where `task` returns a Promise; resolved means done, rejected means error (an `Error` message overrides the error text).

**Motion: the Morph.** The pill narrows to a 52px circle in `dur-slow` · `ease-glide` while the label blurs and fades; the spinner breathes (its arc grows and shrinks, the turn eases in and out instead of spinning linearly). The check or alert draws itself with `ease-settle`. On error the button turns into a `surface` circle with `danger` ink. Back to idle the label comes into focus again.

**What you provide**: a verb label, the task, short done and error texts.

**Do**
- Use it for actions that take between half a second and a few seconds (saving, syncing, sending).
- Keep the status line to a few words; it disappears with the button's return.

**Don't**
- Don't use it for loading a whole screen whose shape you know: use the skeleton.
- Don't block the rest of the screen while it runs.

**Flutter**: `QMorphButton(label: 'Save workout', doneText: 'Saved', onPressed: save)`.
