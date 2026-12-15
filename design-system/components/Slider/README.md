The slider picks a number along a line, when the exact figure matters less than the feel of it: a rest time, an intensity, a portion size. Show the value next to it.

**Structure**: a real `<input type="range" class="q-slider" aria-label="…">`, so keyboard, touch and screen readers work as in the browser. Set the property `--q-fill` on it to the share of the track that is filled (`(value − min) / (max − min)` as a percentage); the script of the preview does it on `input`. The track is a sunken 10px bar with an accent fill, the thumb a raised 28px clay disc in a 44px tall area.

**Motion.** The thumb follows the finger 1:1; there is nothing to animate. Held, it grows to 1.08 and sinks (`shadow-clay-pressed`) in `dur-quick` · `ease-soft`. Native: a touch on the track jumps the thumb there, and each new step plays the `selection` haptic.

**What you provide**: the name, `min`, `max`, `step` and the value; and where to show it (a Text next to the slider).

**States**
- normal: a sunken track, the accent part up to the value, a raised thumb.
- on: none: the position is the value.
- pressed: the thumb grows to 1.08 and sinks.
- disabled: opacity 0.4, no thumb shadow, no touches.
- focus: the global focus ring (3px `focus`, 2px offset), for keyboard focus only. Arrow keys move one step.
- error: none: it has no error state; keep the range to values that are valid.
- loading: none: it never waits for anything.
- empty: none: it always has a value.

**Do**
- Use it for a value in a range with a natural middle.
- Show the current value in text, large enough to read while the thumb covers the line.

**Don't**
- Don't use it for exact small numbers: that is the Stepper.
- Don't use it to switch between views: that is the Segment.

**React Native**: `<QSlider label="Riposo" min={15} max={180} step={15} value={s} onChange={setS} />`. Role `adjustable` with `accessibilityValue`; screen readers adjust it by one step with the increment and decrement actions. In `native/Slider.tsx`.
