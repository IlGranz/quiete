The Halo marks a card whose task is complete: every set of an exercise checked, every item of a list done. It is a quiet acknowledgement, not a celebration: the loud moment stays the Finish wave.

**Structure**: add `q-halo` to the card (`q-card q-halo`). Add `is-on` when the task is complete and remove it when it is reopened, or call `Quiete.halo(card).set(true | false)`. `Quiete.mount()` gives cards that start with `is-on` the settled halo directly.

**Motion: the Halo.**
1. When the task becomes complete, an accent glow breathes in around the card in `dur-slow` (`ease-soft`).
2. It then settles, over `dur-gentle` (`ease-fluid`), into a faint steady halo (30%) that stays while the task is complete.
3. When the task is reopened the halo fades out in `dur-base`.

With reduced motion the halo just switches on and off, with no breath.

**What you provide**: the card, and when its task is complete.

**States**
- normal: the card as it is, no glow.
- on: the task is complete: a glow breathes in, then settles into a faint steady halo (`is-on`).
- pressed: none: it is not a control; the card has its own states.
- disabled: none: it is not a control.
- focus: none: it is not a control.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Use it on the card that owns the task, the moment its last step is done.
- Keep the card's own completed state (a check in the header, the done rows) next to it: the halo adds to it, it does not replace it.

**Don't**
- Light up many cards at once, or use it for a single tap: a chip or a set row gets the Drop.
- Use it for the end of a whole flow: that is the Finish wave.

**React Native**: `<QHalo on={allDone}><QCard>…</QCard></QHalo>` in `quiete_native.tsx`. `radius` matches the card's corners (`radius-lg` by default). `strength` (default 1) multiplies the glow's alpha; keep it between 0.5 and 1.5, a touch, not a new effect. The glow is a `boxShadow` on a layer behind the card, and its opacity follows the same timings.
