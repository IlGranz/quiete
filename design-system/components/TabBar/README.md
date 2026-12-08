The bottom navigation bar is a clay pill on `surface` (`shadow-clay`), with an `accent-soft` recess (`shadow-clay-pressed`) that slides from one item to the next.

**Structure**: `<nav class="q-tabbar" role="tablist">` containing a `q-tabbar__pill` (decorative) and 3–5 `q-tabbar__tab` (`role="tab"`, `aria-selected`), each with a 22px Lucide icon and a one-word label.

**The Slide**: when the item changes, the pill stretches toward the new position, then narrows onto the chosen item (`ease-glide`, a little longer than `dur-base`). The active item turns `accent-ink` and its icon lifts by one pixel.

**What you provide**: the items (icon + label), the active item, the navigation.

**Do**
- Detach it from the edges: `space-4` margin on the sides and above the bottom safe area.
- One-word labels.

**Don't**
- More than 5 items, or items without a label.
- A pill filled with `accent`: it stays `accent-soft`; the filled accent is for the main action.

In Flutter: a `Stack` with `AnimatedPositioned` (or `AnimatedAlign`) for the pill, curve `QCurves.glide`.
