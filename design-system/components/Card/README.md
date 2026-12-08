The card is a clay cushion: `surface` background (or a pastel tint), radius `radius-lg` (24px), shadow `shadow-clay`, padding `space-4` × `space-5`.

**Classes**
- `q-card`: the raised card.
- Pastel tints: `q-card--warm` (`tint-warm`), `q-card--cool` (`tint-cool`), `q-card--accent` (`accent-soft`). Alternate them to tell content types apart, not as decoration.
- `q-card--tap`: the card can be tapped. When pressed it sinks (scale 0.98) and its shadow moves inside (`shadow-clay-pressed`).
- Inside: `q-card__title` (`headline` style) and `q-card__meta` (`caption` style in `ink-muted`). For a hero number use `number-md` or `number-xl` with `q-num`.

**What you provide**: a title, one line of metadata and, if needed, a number or an image (radius `radius-md` inside the card).

**Motion**: in a list, cards enter with the staggered Breath (`q-breath-list` on the container). When tapped, a card opens into its detail with the **Expand** (see Motion).

**Do**
- One card = one thing (a recipe, an exercise, a list).
- Leave at least `space-4` between cards, otherwise the shadows touch.
- At most three different tints per screen.

**Don't**
- Cards inside cards: relief inside relief gets confusing.
- Cards filled with `accent`: the filled accent is reserved for the main action.
- More than three lines of text: the rest belongs in the detail.

**React Native**: `<QCard title="Bench press" meta="4 sets × 8" tint="warm" onPress={open}>…</QCard>` in `quiete_native.tsx`.
