The chip is a clay pill for filters and multiple choices: when off it is raised (`shadow-clay-sm`), when on it sinks in, and the `accent-soft` color spreads like a drop from the touched point.

**Structure**: `<button class="q-chip" aria-pressed="false">` containing `q-chip__check` (a 16px Lucide check icon) and the text. On: class `is-on` and `aria-pressed="true"`.

**The Drop**: on `pointerdown`, set `--x` and `--y` on the chip to the finger position relative to the chip; the `::before` opens from there in `dur-slow` · `ease-soft`. Without coordinates it starts from the center.

**What you provide**: short text (1–3 words), the on/off state, the click handling.

**Do**
- Use them in a horizontally scrolling row, `space-2` apart.
- On = sunken (`shadow-clay-pressed`) + `accent-soft` background + `accent-ink` text + check mark: several signals, not color alone.

**Don't**
- Chips as action buttons: to act, use `Button`.
- More than one row of chips without scrolling.

**React Native**: `<QChip label="Upper body" on={on} onPress={toggle} />` in `quiete_native.tsx` (the drop starts where the finger touched).
