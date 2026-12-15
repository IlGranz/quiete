The dialog is a question that must be answered before going on: a card in the middle of the screen over the scrim. It is for a decision that cannot be undone and that the Delete button's confirm-in-place does not fit (leaving a workout, closing the account, discarding a draft).

**Structure**: `q-dialog` (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`) containing `q-dialog__scrim` and `q-dialog__card` with `q-dialog__title`, an optional `q-dialog__text`, and `q-dialog__actions` with the confirm Button and a ghost cancel. Open it with `is-open`; `q-dialog--local` keeps it inside a positioned parent. Keep focus inside while it is open and give it back to the opener on close.

**Variants**: the confirm Button is primary, or `danger` for a destructive action. The cancel is ghost. A dialog with a single button (a notice) leaves the cancel out.

**Motion.** It eases in with `dur-slow` · `ease-soft`: opacity and a scale from 0.96; out in `dur-base` · `ease-exit`. The scrim fades in `dur-slow`. Reduced motion: only the fades.

**What you provide**: a title that is the question ("Lasciare l'allenamento?"), one line that says what happens, and verb labels for the buttons ("Esci", "Resta"), never "Sì" and "No". On native every text is a prop (`confirmLabel`, `cancelLabel`), with Italian defaults.

**States**
- normal: the card over the scrim, the confirm button first.
- on: open (`is-open`).
- pressed: the buttons squash as everywhere (the Press).
- disabled: none: a dialog that cannot be answered is not shown; disable the confirm only if the content needs input.
- focus: the global focus ring, for keyboard focus only; Escape cancels.
- error: none: show a failure in a Toast after the dialog closes.
- loading: none: put the wait in the Loading button, not in the dialog.
- empty: none: it always has a title.

**Do**
- Use it for one irreversible decision with a clear consequence.
- Make the safe choice easy to reach: the cancel is always there, and the scrim and Escape cancel.

**Don't**
- Don't use it for a quick task or a picker: that is the Sheet.
- Don't use it to confirm a delete in a list: that is the Delete button.
- Don't use it for news: that is the Toast.

**React Native**: `<QDialog visible={open} onClose={() => setOpen(false)} title="Lasciare l'allenamento?" message="I set fatti restano salvati." confirmLabel="Esci" cancelLabel="Resta" destructive onConfirm={leave} />`. `onClose` is called once it has left; `dismissible={false}` keeps the scrim and the back button from cancelling. In `native/Dialog.tsx`.
