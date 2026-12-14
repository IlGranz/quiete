The bottom navigation bar is a clay pill on `surface` (`shadow-clay`), with an `accent-soft` recess (`shadow-clay-pressed`) that moves from one item to the next with the fluid move shared with the segmented control.

**Structure**: `<nav class="q-tabbar" role="tablist">` containing 3–5 `q-tabbar__tab` (`role="tab"`, `aria-selected`), each with a 22px Lucide icon and a one-word label. `Quiete.mount()` (or `Quiete.tabbar(el)`) adds the pill and a colored copy of the labels.

**Motion: the fluid move.** The pill travels for `dur-gentle` on `ease-fluid` (0.4, 0, 0.2, 1): it sets off slowly, speeds up and lands softly. While it travels it blurs a little (up to 5px) and comes back sharp as it lands, and the two labels involved blur and sharpen with it. The label colors swap exactly where the pill passes. A held item sinks to 0.96. Fires `q-change` with `detail.index`.

**What you provide**: the items (icon + label), the active item, the navigation.

**States**
- normal: a clay pill with the tabs and the moving pill on the active one.
- on: the active tab is the state itself (`aria-selected`), see Structure.
- pressed: the touched tab sinks to 0.96.
- disabled: none: a section that is not available is not shown.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only. Arrow keys move the selection.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Detach it from the edges: `space-4` margin on the sides and above the bottom safe area.
- One-word labels.
- In an app, show the icons only (`iconOnly` on native): the labels stay as the tabs' accessibility labels. Pick icons that are clear on their own.

**Don't**
- More than 5 items, or items without a label.
- A pill filled with `accent`: it stays `accent-soft`; the filled accent is for the main action.

**Credits**: the motion is inspired by the "fluid tab interaction" demo by Enzo Manuel Mangano (reactiive.io); the code here is written from scratch.

**React Native**: `<QTabBar items={[{ label: 'Today', icon: (color, size) => <House color={color} size={size} /> }, …]} index={i} onChange={go} />` in `quiete_native.tsx`. The pill squashes and blurs on the way (the blur needs Android 12+); a long label shrinks to fit its cell; `iconOnly` hides the labels, which stay as accessibility labels. For the bar at the bottom of an app use `<QFloatingTabBar bottomInset={insets.bottom} … />`: only the oval floats over the page, with nothing behind it, so the page scrolls under the bar and shows all around it. Add `qTabBarSpace(insets.bottom)` to the bottom padding of every scrolling screen under it.

**Flutter** (frozen, no longer updated): `QTabBar(items: [...], index: i, onChanged: ...)` in `quiete_widgets.dart` (pill on `QCurves.fluid`, `ImageFiltered` blur pulse, `ClipPath` crossover of the labels).
