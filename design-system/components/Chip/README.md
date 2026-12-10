The chip is a clay pill for filters and multiple choices: when off it is raised (`shadow-clay-sm`), when on it sinks in, and the `accent-soft` color spreads like a drop from the touched point.

**Structure**: `<button class="q-chip" aria-pressed="false">` containing `q-chip__check` (a 16px Lucide check icon) and the text. On: class `is-on` and `aria-pressed="true"`.

**Choice style**: the chip shares one look with the Check, written once in `bundle.css`: `surface` with a `border-control` `line-strong` border and `shadow-clay-sm` when off; `accent-soft` (the border too, same width, so nothing moves), `shadow-clay-pressed` and `accent-ink` when on; text 14/20, weight 600. The border color changes together with the Drop. On native the helper `qChoice(c, on)` returns `{ box, clay, ink }`, the shared source of that look. Disabled (`:disabled` or `aria-disabled="true"`): opacity 0.4, no shadow, no touches. The pill is 40px tall and an invisible `::after` makes the hit area 44px.

**The Drop**: `bundle.js` sets `--x` and `--y` on the chip on `pointerdown` (the finger position relative to the chip); the `::before` opens from there in `dur-slow` · `ease-soft`. Without coordinates it starts from the center. Nothing to write in your page.

**What you provide**: short text (1–3 words), the on/off state, the click handling.

**States**
- normal: the choice style, off: `surface`, `line-strong` border, raised.
- on: the choice style, on: `accent-soft`, `accent-ink` text and check, sunken; the color spreads from the touched point (the Drop).
- pressed: the Press squash.
- disabled: opacity 0.4, no shadow, no touches (`:disabled` or `aria-disabled="true"`).
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use them in a horizontally scrolling row, `space-2` apart.
- On = sunken (`shadow-clay-pressed`) + `accent-soft` background + `accent-ink` text + check mark: several signals, not color alone.

**Don't**
- Chips as action buttons: to act, use `Button`.
- More than one row of chips without scrolling.

**React Native**: `<QChip label="Upper body" on={on} onPress={toggle} disabled />` in `quiete_native.tsx` (the drop starts where the finger touched).
