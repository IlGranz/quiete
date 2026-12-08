The glass wave closes something big (a week of workouts, a plan finished): a band of frosted glass sweeps across the screen, the tiles ripple as it passes, and a soft haze stays under a summary card.

**Structure**: `q-glass` (any card or screen area) containing the content, optional `q-glass__tile` elements (they ripple), a `q-glass__card` summary, a button with `data-q-sweep` and, in the summary, one with `data-q-reset`. `Quiete.glassWave()` (run by `Quiete.mount()`) adds the `q-glass__wave` layer.

**Motion: the Glass wave.** The band crosses from left to right in `dur-gentle` × 1.4 · `ease-soft`: its leading edge is a bright, slightly slanted line, behind it the content stays blurred (14px) under a veil of `bg`. Each tile squashes and springs back when the edge reaches it. The summary card enters with the Breath when the wave is almost through. Back fades the haze out in `dur-slow`. With reduced motion the haze just fades in.

**What you provide**: the content to sweep, the summary (a big number and one line), a way back.

**Do**
- Keep it for real milestones, at most once per session; it is the Milestone's big sibling.

**Don't**
- Don't use it for ordinary saves: the loading button's check is enough.

**Flutter**: `QGlassWave(summary: …, child: …)`; call `sweep()` and `reset()` through a `GlobalKey<QGlassWaveState>`.
