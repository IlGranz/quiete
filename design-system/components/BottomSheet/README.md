The bottom sheet brings a short task up from the bottom edge without leaving the screen: it rises softly, follows the finger 1:1, closes with a drag down or a tap on the scrim, and its height follows the page in view as you swipe.

**Structure**: `q-sheet` containing `q-sheet__scrim` and `q-sheet__panel` (`role="dialog"`, `aria-modal`, an `aria-label`), which holds `q-sheet__grip`, `q-sheet__track` with one `q-sheet__page` per step, and an optional `q-sheet__dots`. The track is a real horizontal scroller with snap points. Buttons with `data-q-next`, `data-q-prev` and `data-q-close` move between pages or close it. Add `q-sheet--local` to keep it inside a positioned parent instead of the whole viewport.

**Use**: `const s = Quiete.sheet(el); s.open();` — also `s.close()` and `s.go(n)`. Escape closes it and focus returns to what opened it; once it is out of sight it goes back to the first page. Fires `q-page` when the page changes.

**Motion: the Sheet.** It rises in `dur-gentle` · `ease-sheet` (fast start, very long soft landing) and leaves in `dur-slow` with the same curve. The first 10px of a drag decide the direction. Down, it follows the finger 1:1 (up, with a little resistance); let go past 100px or with a quick flick and it closes, otherwise it springs back. Sideways, the pages scroll (natively with touch, dragged with a mouse) and snap; while they move, the panel's height chases the blend of the two pages in view with `ease-settle`. The scrim fades with the drag.

**Look**: `surface-raised` with `radius-xl` top corners and `shadow-float`; the grip is a 72 × 4 line in `line-strong` at 60%; fields inside cut their border with `surface-raised`.

**What you provide**: one to three short pages, a clear last action ("Done").

**States**
- normal: open: the panel covers the lower part of the screen over a scrim.
- on: none: it is either open or not in the page.
- pressed: none: the panel follows the finger while dragged, there is no squash.
- disabled: none: close and action buttons are normal buttons, see Button.
- focus: focus stays inside the sheet while it is open; the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use it for quick choices and short flows that belong to the current screen.

**Don't**
- Don't stack a sheet on a sheet.
- Don't put long scrolling content in it: open a page instead.

**React Native**: `<QSheet visible={open} onClose={() => setOpen(false)} label="…" pages={[…]} />` in `quiete_native.tsx`; inside a page, `useQSheet().next()`, `.prev()`, `.close()`. The pages are a paging `ScrollView`, each one measured so the height follows the swipe.

**Flutter** (frozen, no longer updated): `showQSheet(context, pages: [...])`; inside a page, `QSheetPager.of(context).next()`. The pages are a `PageView`, each one measured so the height can follow the swipe.

**Credits**: inspired by the "scrollable bottom sheet" demo by Enzo Manuel Mangano (reactiive.io); the code here is written from scratch.
