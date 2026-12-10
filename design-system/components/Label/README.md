The section label names a group of rows: "Oggi", "Dispensa". It is the `label` type (12/16, 700, uppercase) in `ink-muted`.

**Structure**: `<h2 class="q-label">Oggi</h2>` (use a heading element, or `role="heading"` with an `aria-level`, so the group is findable by a screen reader). The class `q-label` is the type class in `quiete.css`; `bundle.css` adds the `ink-muted` color and removes the heading margin. It has no spacing of its own: the screen decides the gap above and below.

**What you provide**: one or two words, sentence case in the source (the type class makes it uppercase).

**States**
- normal: uppercase `label` text in `ink-muted`.
- on: none: it has no on/off state.
- pressed: none: it is not interactive.
- disabled: none: it is not interactive.
- focus: none: it is not interactive.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use it only to label groups, as the Typography page says.

**Don't**
- Use it for the title of a screen (that is the Top bar) or for body text.

**React Native**: `<QLabel>Oggi</QLabel>` in `quiete_native.tsx` (`accessibilityRole="header"`).

