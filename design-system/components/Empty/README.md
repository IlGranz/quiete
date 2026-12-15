The empty state fills a list or a screen that has nothing in it yet. It says what is missing, kindly, and offers the next step.

**Structure**: `<div class="q-empty">` with `q-empty__title` (`title-2`, `ink`), `q-empty__text` (`body`, `ink-muted`) and, optionally, one `q-btn q-btn--soft` after `space-3`. A centered column, padding `space-6`, gap `space-2`.

**Copy**: kind, and with an action: "Nessuna ricetta ancora. Aggiungi la prima." The button starts with a verb: "Aggiungi una ricetta". No exclamation marks, no blame.

**What you provide**: the title, one line of text, and the action (if there is one that makes sense). Optionally an illustration: a 4:3 PNG from `assets/Mascots/empty/`, decorative, 12 dp above the title, never cropped or tinted.

**States**
- normal: a centered title, text and an optional button.
- on: none: it has no on/off state.
- pressed: only the button, see Button.
- disabled: none: the action is always available.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only. (the button).
- error: none: a failure is not an empty state; say what went wrong in a Toast.
- loading: none: use the Skeleton while loading.
- empty: this component is the empty state.

**Do**
- Use one button at most, soft, never the screen's accent button if the screen already has one.

**Don't**
- Use it for an error or while loading: errors go in a Toast, loading is the Skeleton.

**React Native**: `<QEmpty title="Nessuna ricetta ancora" text="Aggiungi la prima." action={{ label: 'Aggiungi una ricetta', onPress }} />` in `native/Empty.tsx`. With an illustration: `<QEmpty illustration={require('quiete/assets/Mascots/empty/meals-spesa.png')} illustrationWidth={148} title=… />`. The mascot alone is `QMascot` (`native/Mascot.tsx`): `source`, `size` (width, dp), `ratio`, optional `label`. Import the one image you need, so the app bundles only its own family.

