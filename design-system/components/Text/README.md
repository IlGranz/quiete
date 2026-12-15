The text component is a step of the type scale in a color of the theme, so a screen never writes a font size or a hex value of its own. On the web the same is done with the classes.

**Structure**: `q-text` (body, `ink`) with one step modifier, `q-text--display`, `--title1`, `--title2`, `--headline`, `--callout`, `--caption` or `--label` (uppercase), and one tone, `--muted`, `--faint`, `--accent` (the readable `accent-ink`), `--danger`, `--success` or `--warning`. `q-text--numeric` lines digits up.

**What you provide**: the words, the step by role (a screen title is `title1`, a section `title2`, a row `body`, a hint `caption`), and the tone only when it means something: `muted` for secondary, `danger` for a problem.

**States**
- normal: the step's size and weight in the chosen ink.
- on: none: it has no selected state.
- pressed: none: it is not touchable (put it in a Button or a Card).
- disabled: none: mute it with the `faint` tone only if the whole control is disabled.
- focus: none: it never takes focus.
- error: the `danger` tone, with words that say what is wrong: color is never the only signal.
- loading: none: use the Skeleton while text loads.
- empty: none: do not render an empty text.

**Do**
- Pick the step by what the text is, not by how big you want it.
- Keep `ink-muted` and `ink-faint` for text that can be missed: `ink-faint` does not reach the text contrast on every surface, so never put a needed sentence in it.

**Don't**
- Don't set a font size, weight or color on the side: change the step or the tone.
- Don't use `accent` as decoration: the accent is for the one filled element, and `accent-ink` for links and states.

**React Native**: `<QText variant="title2" tone="muted" weight="700" numeric>…</QText>` in `native/Text.tsx`; it takes every Text prop and follows the system's text size. `variant` is the scale step (`display`, `title1`, `title2`, `headline`, `body`, `callout`, `caption`, `label`).
