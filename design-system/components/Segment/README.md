The segment switches between two to four views of the same content, with a pill that moves to the chosen option with the fluid move (the same as the tab bar) while the label colors swap exactly where its edge passes.

**Structure**: `q-segment` (`role="tablist"`, with an `aria-label`) containing `q-segment__item` buttons (`role="tab"`, `aria-selected`). `Quiete.segment()` (run by `Quiete.mount()`) adds the pill and a second copy of the labels (`q-segment__ink`, in the pill's text color) clipped to the pill, so the swap follows the edge pixel by pixel. Arrow keys move the selection.

**Variants**: default, an `accent` pill with `on-accent` labels (counts as the screen's one filled element); `q-segment--soft`, a raised `surface-raised` pill with `accent-ink` labels.

**Motion: the Fluid move.** The pill and the clip travel together in `dur-gentle` · `ease-fluid`: slow start, faster in the middle, soft landing. On the way the pill blurs a little (up to 5px) and squashes, then comes back sharp as it lands; the two labels involved blur and sharpen with it. There is no color fade: the letters change color as the pill covers them. A held option sinks to 0.96. Fires `q-change`.

**Credits**: inspired by the "fluid tab interaction" demo by Enzo Manuel Mangano (reactiive.io); the code here is written from scratch.

**What you provide**: two to four short labels (one word each), the selected index, what to show for each.

**States**
- normal: a recessed or raised track with the pill on the selected option.
- on: the selected option is the state itself (`aria-selected`), see Structure.
- pressed: the touched cell sinks to 0.96.
- disabled: none: a view that is not available is not shown.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only. Arrow keys move the selection.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use it for filters and periods on the same screen: Week / Month / Year, Breakfast / Lunch / Dinner.

**Don't**
- Don't use it for navigation between sections of the app: that is the tab bar.
- Don't put more than one accent segment on a screen.

**React Native**: `<QSegment labels={['Week', 'Month', 'Year']} index={i} onChange={show} />` in `native/Segment.tsx`; `soft` for the soft variant. The pill squashes and blurs on the way (the blur needs Android 12+).

**Flutter** (frozen, no longer updated): `QSegment(labels: ['Week', 'Month', 'Year'], onChanged: show)`; `soft: true` for the soft variant.
