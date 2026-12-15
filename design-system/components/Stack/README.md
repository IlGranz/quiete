The stack lays its children out in a column (or a row) with one gap from the space scale between them. It replaces the margins between siblings: a child that is not rendered leaves no gap behind. It draws nothing of its own.

**Structure**: `q-stack` (a flex column, gap `space-3`). `q-stack--row` for a row, `q-stack--wrap` to continue on the next line, `q-stack--center` and `q-stack--between` for the alignment, and `q-stack--gap-1` … `--gap-8` (or `--q-gap`) for the gap.

**What you provide**: the gap, as a step of the space scale: 2 inside a group, 3 between rows, 5 between sections.

**States**
- normal: children laid out with one gap.
- on: none: it has no selected state.
- pressed: none: it is not touchable.
- disabled: none: it is not interactive.
- focus: none: it never takes focus.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: with no children it takes no space.

**Do**
- Use one gap per group and change the step between groups, so the rhythm of the screen is readable.

**Don't**
- Don't add a margin to a child to adjust the gap: change the gap, or use another Stack.
- Don't nest Stacks only to add padding.

**React Native**: `<QStack gap={4} row align="center" justify="space-between" wrap>…</QStack>` in `native/Stack.tsx`; it takes every View prop. `gap` is 1 to 8.
