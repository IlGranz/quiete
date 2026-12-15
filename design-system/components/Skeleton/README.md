The skeleton holds the place of content that is still loading, so the screen does not jump when it arrives. Use it instead of a spinner on lists and cards.

**Structure**: any block with the class `q-skeleton`, sized by you (`height`, `width`). `surface-sunken` with a light wave sliding across (1.6s, `ease-glide`, repeating), `radius-md`. A list row is usually two blocks: a title (about 60% wide, 20px) and a line under it (40%, 14px). Add `aria-hidden="true"` to the blocks and `aria-busy="true"` to the list that is loading.

**Motion**: the wave runs on the web. On native the blocks breathe their opacity between 0.55 and 1 in `dur-gentle` · `ease-soft`, rows 120ms apart. With reduced motion they stay still.

**What you provide**: blocks with the size of the real content.

**States**
- normal: none: it only exists while loading.
- on: none: it has no on/off state.
- pressed: none: it is not interactive.
- disabled: none: it is not interactive.
- focus: none: it is not interactive.
- error: none: it has no error state.
- loading: sunken blocks with a light wave (web); on native they breathe, rows 120ms apart. Reduced motion: still.
- empty: none: it has nothing to be empty of.

**Do**
- Match the shape of what will appear, and show a few rows, not a screenful.

**Don't**
- Show it for more than a moment on local data, and never together with a spinner.

**React Native**: `<QSkeleton rows={6} box />` in `native/Skeleton.tsx` (list rows; `box` for a single block).

