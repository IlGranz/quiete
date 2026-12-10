The brand moves, live: Breath (staggered entrance), Expand (a card that becomes a page) Milestone (drawn check, wave, puffing badge and counting number) and Page (tap a workout to open it, Back to return: the new page rises and fades in, the old one sinks and fades out faster).

The rules and exact values are in the **Motion** section; Press, Drop and the Fluid move can be seen in Button, Chip and TabBar.

**What you provide**: the element to animate and its starting point (the finger, the tapped card). The ready-made classes are `q-breath`, `q-breath-list`, `q-press`, `q-exit` and `q-milestone` in `bundle.css`.

**Do**
- Keep the Milestone for real moments (workout finished, record, first recipe saved): if it happens on every tap it stops being special.
- Respect "reduce motion": only fades remain.

**Don't**
- Animations that start on their own and loop (except the loading skeleton).
- Staggering more than 8 elements.
