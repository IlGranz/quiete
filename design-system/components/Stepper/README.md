The stepper changes a number by steps: servings, sets, quantity. Two icon buttons around the value.

**Structure**: `<div class="q-stepper" role="group" aria-label="Burrito" data-q-value="2" data-q-min="0" data-q-max="10" data-q-increment="1">` containing a `q-iconbtn` with `data-q-step="-1"`, `<span class="q-stepper__value" aria-live="polite">` and a `q-iconbtn` with `data-q-step="1"`. Gap `space-1`. The value is in `number-md` (tabular figures, `ink`), at least 32px wide, centered. The − icon is `ink-muted`, the + icon is `accent-ink`.

**Attributes**: `data-q-value` (the current value), `data-q-min` (default 0), `data-q-max` (none = no limit), `data-q-increment` (default 1), `data-q-collapse` (see below).

**Soft variant**: add the class `q-stepper--soft` (React Native: `soft`) for the theme's tint: both buttons on `accent-soft`, both icons and the value in `accent-ink`. Use it when a screen is built around the accent (a sage meal counter, say). It changes colors only; the default stays as above.

**Limits**: at the minimum the − button is disabled, at the maximum the + button is disabled. The value is clamped and never goes past a limit. With `data-q-collapse`, at the minimum the − button and the value are hidden and only + shows: the screen stays calm while the item is "not added" (the stepper gets the class `is-collapsed`).

**Behavior**: `bundle.js` handles the clicks on `.q-stepper [data-q-step]` (also on steppers added later), clamps, writes `data-q-value` and the value text, updates the disabled buttons and dispatches `q-change` with `detail.value`, like the segment does. `Quiete.stepper(el)` returns `{ value(), set(n), step(±1) }`. Haptic: light on each step; none when a limit blocks it (the button is disabled).

**What you provide**: the aria-label of the group (what is being counted), the labels of the two buttons ("Meno", "Più"), the limits, and what to do on `q-change`.

**States**
- normal: the − button, the value and the + button.
- on: none: it has no on/off state.
- pressed: each button squashes to 0.94 (see Icon button).
- disabled: none for the whole control: at a limit only that button is disabled (− at the minimum, + at the maximum).
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: with `collapse`, at the minimum the − button and the value are hidden and only + shows.

**Do**
- Set a `max` when the number has a sensible ceiling: it keeps the + button honest.
- Use `data-q-collapse` when "zero" means "not here yet", so the row stays calm.

**Don't**
- Use it for a long range: for that use a field with `inputmode="numeric"`.

**React Native**: `<QStepper value={n} onChange={setN} min={0} max={10} step={1} collapse soft roll label="burrito" minusLabel="…" plusLabel="…" format={(v) => …} />` in `native/Stepper.tsx`. `roll` makes the value roll like a QNumber when it changes (use it where the number is the point, such as a count of meals).
