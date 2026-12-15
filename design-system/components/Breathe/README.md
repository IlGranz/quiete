Breathe is the Quiete loader, everywhere something is loading: screens, sections, and inside the loading button in place of a spinner. It is a cloud of particles on a slowly turning sphere that breathes in and out, about one breath every 4 seconds, while soft ripples travel over it. Calm on purpose: something is happening, nothing is wrong.

**Structure**: `<div class="q-breathe"></div>` inside a `role="status"` wrapper with an `aria-label` (or a visible line of text). `Quiete.mount()` (or `Quiete.breathe(el)`) adds a canvas and draws into it (the controller has `start()`, `stop()` and `destroy()`; `{manual: true}` waits for `start()`, `{spin: 2}` turns it faster) in the element's text color: `accent-ink` by default, `q-breathe--ink` for `ink`. Sizes: default 160px, `q-breathe--sm` 72px, `q-breathe--lg` 280px, or any width (it stays square). The number of particles follows the size (about 90 to 6,000).

**Motion**: points sit on a Fibonacci sphere; each frame they are pushed along their normal by the breath (+9% at full inhale) and two travelling ripples, the sphere turns slowly on a tilted axis, and the points are drawn in depth layers (far ones faint and small). It pauses when off screen or in a hidden tab. With reduced motion it draws one still frame that only fades gently.

**States**
- normal: none: it only exists while something is loading.
- on: none: it has no on/off state.
- pressed: none: it is not interactive.
- disabled: none: it is not interactive.
- focus: none: it is not interactive.
- error: none: it has no error state.
- loading: a particle cloud that breathes (the whole component).
- empty: none: it has nothing to be empty of.

**Do**
- Use it when the wait is longer than about half a second: a list loading, a sync, an import.
- Pair it with a short line of text that says what is loading.

**Don't**
- Put it in other buttons: inside buttons it belongs only to the loading button, which runs it itself.
- Show two at once in the same view.

**Credits**: inspired by the "particle breath" effect on limot.dev; the code here is written from scratch.

**React Native**: `<QBreathe size={160} />` in `native/Breathe.tsx` (Skia, same math; up to about 1,800 particles); `QLoadingButton` uses a 40px one while loading.

**Flutter** (frozen, no longer updated): `QBreathe(size: 160)` in `quiete_widgets.dart` (a `CustomPainter` on a repeating ticker, same math); `QMorphButton` uses a 40px one while loading.
