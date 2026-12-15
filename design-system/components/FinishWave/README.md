The finish wave closes something big: the end of a workout, a finished week, a plan completed. It is the one loud moment of the system, so use it once per flow.

**Structure**: `q-finish` (the screen or card that gets covered) containing the content, the button that ends the task with `data-q-finish`, and a `q-finish__summary` with what to show at the end: `q-finish__eyebrow`, `q-finish__big`, `q-finish__row` lines (`<span>` label, `<b>` value), `q-finish__actions`. Buttons with `data-q-finish-back` close it. `Quiete.mount()` (or `Quiete.finish(el)`) adds the effect layers.

**Motion: the Finish wave.**
1. A soft iridescent aura (pastel pink, lilac, sky, mint, peach) lights up on the pressed button in `dur-base` and keeps breathing.
2. `dur-instant` later a wave rolls out of the button over the whole area, about `dur-gentle` × 1.9: it sets off at once and gathers speed. A blurred pastel spectral edge rides its front; behind it the screen sinks into a dark frosted haze (backdrop blur 18px, darkened).
3. When the wave has passed the middle, the summary breathes in line by line (Breath, `stagger` × 2) and the first button gets focus. Fires `q-finish`.
4. Back/Done fades it all out in 360ms; Escape does the same.

With reduced motion the haze and the summary simply fade in.

**What you provide**: the trigger, the summary content, what Done does.

**States**
- normal: the quiet screen before the wave.
- on: none: the wave runs once and ends; `is-finishing` is its running state.
- pressed: none: it is not a control.
- disabled: none: it is not a control.
- focus: none: it is not a control.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Start it from the button that ends the task, so the wave comes out of the finger.
- Keep the summary short: one big number and two to four lines.

**Don't**
- Use it for small saves: those get the Morph button or the Milestone check.
- Put long text or forms in the summary.

**Credits**: inspired by the checkmate effect in the "chessboard" demo by Enzo Manuel Mangano (reactiive.io); the code here is written from scratch.

**React Native**: `<QFinishWave ref={wave} summary={[<QFinishEyebrow>…</QFinishEyebrow>, <QFinishBig>…</QFinishBig>, <QFinishRow label value />, …]}>…</QFinishWave>` in `native/FinishWave.tsx`; call `wave.current?.play(buttonRef)` from the button that ends the task and `reset()` from Done. Skia draws the ring and the aura, `expo-blur` makes the haze inside the growing circle. On Android the blur reads the content through a `BlurTargetView` (the component adds it around its children) and needs Android 12+; older phones get the dark haze without blur.

**Flutter** (frozen, no longer updated): `QFinishWave(summary: …, child: …)`; call `play(from: buttonKey)` and `reset()` through a `GlobalKey<QFinishWaveState>` (a `CustomPainter` draws the ring and the aura, `BackdropFilter` clipped to the growing circle makes the haze).
