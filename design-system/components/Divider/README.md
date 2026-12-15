The divider is a 1px hairline in `line` that separates two groups of content on the same surface. It carries no meaning of its own, so screen readers skip it.

**Structure**: `<hr class="q-divider">` (or `<div class="q-divider" role="presentation">`). `q-divider--vertical` stretches it to the height of a flex row.

**What you provide**: nothing; place it between two groups. Leave the space around it to the layout (a Stack gap, or `inset` on native).

**States**
- normal: a 1px `line` hairline.
- on: none: it has no selected state.
- pressed: none: it is not touchable.
- disabled: none: it is not interactive.
- focus: none: it never takes focus.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use it between groups of rows that do not already have their own divider.

**Don't**
- Don't put one between every row of a list: the check row and the radio row already draw theirs.
- Don't use it as a frame: Quiete shapes things with clay, not with lines.

**React Native**: `<QDivider />`, `<QDivider vertical />`, `inset={4}` (a step of the space scale at each end) in `native/Divider.tsx`.
