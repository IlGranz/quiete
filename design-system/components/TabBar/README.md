Two variants, both available until one is chosen: **fluid** (the default, below) and **glass** (a candidate, further down).

The bottom navigation bar is a clay pill on `surface` (`shadow-clay`), with an `accent-soft` recess (`shadow-clay-pressed`) that moves from one item to the next with the fluid move shared with the segmented control.

**Structure**: `<nav class="q-tabbar" role="tablist">` containing 3–5 `q-tabbar__tab` (`role="tab"`, `aria-selected`), each with a 22px Lucide icon and a one-word label. `Quiete.mount()` (or `Quiete.tabbar(el)`) adds the pill and a colored copy of the labels.

**Motion: the fluid move.** The pill travels for `dur-gentle` on `ease-fluid` (0.4, 0, 0.2, 1): it sets off slowly, speeds up and lands softly. While it travels it blurs a little (up to 5px) and comes back sharp as it lands, and the two labels involved blur and sharpen with it. The label colors swap exactly where the pill passes. A held item sinks to 0.96. Fires `q-change` with `detail.index`.

**What you provide**: the items (icon + label), the active item, the navigation.

**Do**
- Detach it from the edges: `space-4` margin on the sides and above the bottom safe area.
- One-word labels.

**Don't**
- More than 5 items, or items without a label.
- A pill filled with `accent`: it stays `accent-soft`; the filled accent is for the main action.

**Credits**: the motion is inspired by the "fluid tab interaction" demo by Enzo Manuel Mangano (reactiive.io); the code here is written from scratch.

**Flutter**: `QTabBar(items: [...], index: i, onChanged: ...)` in `quiete_widgets.dart` (pill on `QCurves.fluid`, `ImageFiltered` blur pulse, `ClipPath` crossover of the labels).

## Glass variant (candidate)

A dark bar (`ink` in Recipes, `surface-raised` with a `line` rim in the gym themes) where the selection is a drop of glass. Unselected items show only their icon; the selected one shows its label too.

**Structure**: the same markup with `class="q-tabbar q-tabbar--glass"`. `Quiete.mount()` (or `Quiete.tabbar(el)`) sees the class and adds the drop: a lens holding a magnified copy of the bar (hidden from assistive tech, not focusable) and the glass on top.

**Motion: the glass drop.** Two springs drive it: its position and its lift (0 resting in the cell, 1 inflated past the bar).
- Touch: the drop inflates where it is (taller and wider than the bar, the copy seen through it grows to 1.14×, a shadow drops under it) and follows the finger once it moves more than 4px, choosing the tab under it as it goes.
- Release or tap: the tab under the finger is chosen, the drop glides over and deflates once it has landed, never before 700ms, so a quick tap still shows the whole move (about 0.9s).
- On the way it stretches with its speed (up to 1.22 wide, 0.86 tall), like a liquid.
- Arrow keys and Enter move it with a smaller lift. Fires `q-change` with `detail.index`. With reduced motion it jumps without lifting.

**Why a magnified copy**: real refraction of the backdrop (`backdrop-filter` with an SVG displacement map) works only in Chromium; a copy of the bar seen through the lens looks the same on a bar we draw ourselves, and works everywhere.

**Credits**: inspired by a "Liquid Glass Floating Nav" shot on Dribbble; the code here is written from scratch.

**Flutter**: `QTabBar(glass: true, items: [...], index: i, onChanged: ...)`: the same springs on a `Ticker`, the copy in a `ClipRRect` with `Transform.scale`, the glass painted by a `CustomPainter`.
