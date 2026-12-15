The blur stack shows the last few things added (sets logged, products added) and makes each addition feel physical: the new card flies out of the add button, the others make room, and every card is blurred along its own movement.

**Structure**: `q-blurstack` (with `--q-rows`, default 3, and `--q-row`, default 76px) containing `q-blurstack__add`, a round `q-btn q-btn--primary`. Cards are created by your `make()` function and get `q-blurstack__item` (a `surface` clay card, `radius-lg`).

**Use**: `Quiete.blurStack(el, {make: () => node}).add()`; the add button already calls it.

**Motion: the Blur.** The new card starts small and round inside the button and flies to the bottom slot in `dur-gentle` × 0.8 · `ease-soft`, growing into a card; the others slide up one slot with `ease-settle`; the oldest leaves upwards with `ease-exit`. Each frame, every moving card gets a vertical-only blur proportional to its speed (up to 14px), so fast movements streak and slow ones are sharp. With reduced motion there is no blur.

**What you provide**: the content of each card (title and one meta line), how many rows to keep.

**States**
- normal: a list of cards, each blurred by how fast it moves.
- on: none: it has no on/off state.
- pressed: none: the cards inside are normal cards.
- disabled: none: it is not a control.
- focus: none: it is not a control.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: use the Empty state in its place.

**Do**
- Use it where adding is the main gesture and the user wants to see the last few at a glance.

**Don't**
- Don't use it for the full list: link to it.

**React Native**: `<QBlurStack items={items} onAdd={add} />` in `native/BlurStack.tsx` (items oldest first, the last `rows` are shown). React Native has no cheap blur for views, so the cards move without the motion blur.

**Flutter** (frozen, no longer updated): `QBlurStack(itemBuilder: (context, i) => …)`; add from code with a `GlobalKey<QBlurStackState>`.
