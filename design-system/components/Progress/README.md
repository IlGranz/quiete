The progress bar shows how far something has come: a sunken track with an accent fill. With a known value the fill grows to it; without one the bar is indeterminate and a calm band slides along.

**Structure**: `q-progress` (`role="progressbar"`, `aria-label`, `aria-valuemin="0"`, `aria-valuemax="100"` and `aria-valuenow`; leave `aria-valuenow` out when indeterminate) containing `q-progress__track` with `q-progress__fill`, and optionally `q-progress__head` with the label and an `output` with the percentage. The value goes in the custom property `--q-value` (0 to 1) on the track.

**Variants**: `q-progress--indeterminate` for an unknown length.

**Motion.** The fill grows to a new value in `dur-slow` · `ease-settle`. The indeterminate band slides in `dur-gentle` × 3 · `ease-glide`, endlessly; with reduced motion it stays still at half.

**What you provide**: the accessible name, and the value from 0 to 1 when it is known. Say what is progressing in the name ("Sincronizzazione", "Passo 2 di 4").

**States**
- normal: a 10px sunken track with an accent fill to the value.
- on: none: it is a measure, not a choice.
- pressed: none: it is not touchable.
- disabled: none: a bar that is not running is not shown.
- focus: none: it never takes focus.
- error: none: show the failure with the Toast or the Loading button, not with the bar.
- loading: indeterminate, when the length is unknown.
- empty: the value 0: only the empty track.

**Do**
- Use it for work with steps or a known length: an import, a plan's week, a multi-step form.
- Use the indeterminate one only when you really cannot tell how long it takes.

**Don't**
- Don't use it for waiting inside a button: that is the Loading button.
- Don't use it to load content: that is the Skeleton or the Breathe loader.

**React Native**: `<QProgress value={0.4} label="Sincronizzazione" showValue />`; leave `value` out for the indeterminate one. Role `progressbar`, with `accessibilityValue`. In `native/Progress.tsx`.
