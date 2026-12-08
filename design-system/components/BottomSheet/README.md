The bottom sheet brings a short task up from the bottom edge without leaving the screen: it rises softly, follows the finger, closes with a drag down or a tap on the scrim, and springs its height to each of its pages.

**Structure**: `q-sheet` containing `q-sheet__scrim` and `q-sheet__panel` (`role="dialog"`, `aria-modal`, an `aria-label`), which holds `q-sheet__grip`, `q-sheet__track` with one `q-sheet__page` per step, and an optional `q-sheet__dots`. Buttons with `data-q-next`, `data-q-prev` and `data-q-close` move between pages or close it. Add `q-sheet--local` to keep it inside a positioned parent instead of the whole viewport.

**Use**: `const s = Quiete.sheet(el); s.open();` — also `s.close()` and `s.go(n)`. Escape closes it and focus returns to what opened it.

**Motion: the Sheet.** It rises in `dur-gentle` · `ease-sheet` (fast start, very long soft landing) and leaves in `dur-slow` with the same curve. Dragged, it follows the finger 1:1 down and with a little resistance up; let go past 30% of its height or with a quick flick and it closes, otherwise it springs back. Pages slide sideways with `ease-glide` while the panel's height springs to the new page with `ease-settle`. The scrim fades with the drag.

**Look**: `surface-raised` with `radius-xl` top corners and `shadow-float`; the grip is a 40 × 5 pill in `line-strong`; fields inside cut their border with `surface-raised`.

**What you provide**: one to three short pages, a clear last action ("Done").

**Do**
- Use it for quick choices and short flows that belong to the current screen.

**Don't**
- Don't stack a sheet on a sheet.
- Don't put long scrolling content in it: open a page instead.

**Flutter**: `showQSheet(context, pages: [...])`; inside a page, `QSheetPager.of(context).next()`.
