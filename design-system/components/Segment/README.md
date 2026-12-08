The segment switches between two to four views of the same content, with a pill that slides to the chosen option while the label colors swap exactly where its edge passes.

**Structure**: `q-segment` (`role="tablist"`, with an `aria-label`) containing `q-segment__item` buttons (`role="tab"`, `aria-selected`). `Quiete.segment()` (run by `Quiete.mount()`) adds the pill and a second copy of the labels (`q-segment__ink`, in the pill's text color) clipped to the pill, so the swap follows the edge pixel by pixel. Arrow keys move the selection.

**Variants**: default, an `accent` pill with `on-accent` labels (counts as the screen's one filled element); `q-segment--soft`, a raised `surface-raised` pill with `accent-ink` labels.

**Motion: the Crossover.** The pill and the clip slide together in `dur-base` · `ease-glide`; there is no color fade, the letters change color as the pill covers them.

**What you provide**: two to four short labels (one word each), the selected index, what to show for each.

**Do**
- Use it for filters and periods on the same screen: Week / Month / Year, Breakfast / Lunch / Dinner.

**Don't**
- Don't use it for navigation between sections of the app: that is the tab bar.
- Don't put more than one accent segment on a screen.

**Flutter**: `QSegment(labels: ['Week', 'Month', 'Year'], onChanged: show)`; `soft: true` for the soft variant.
