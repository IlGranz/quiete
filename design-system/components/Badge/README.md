The badge is a count on an icon: items on the list, unread notices.

**Structure**: `<span class="q-badge-host">` (position: relative) holding a 24px icon and `<span class="q-badge">3</span>`. The badge is a pill, at least 20px wide and 18px tall, padding 0 5px, `accent-ink` background and `on-accent` figures in the `label` size (12/16, 700, no uppercase, tabular). It sits 6px above the icon and 14px from its left edge. It is not interactive and is hidden from the touch.

**Behavior**: `Quiete.badge(el, n)` writes the count: hidden at 0, `99+` above 99. A badge with `data-q-count="n"` is filled by `Quiete.mount()`. Give the host (the tab, the button) an `aria-label` that says the count ("Lista, 3 elementi"): the badge itself is only decoration.

**What you provide**: the count, and the accessible label of the thing it sits on.

**States**
- normal: a pill with the count on the icon.
- on: none: it has no on/off state.
- pressed: none: it is not interactive.
- disabled: none: it is not interactive.
- focus: none: it is not interactive.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: hidden when the count is 0.

**Do**
- Keep it to a count: for a state or a warning, use text or the Halo.

**Don't**
- Put more than one on a screen element, or show a badge with 0.

**React Native**: `<QBadge n={3}>{icon}</QBadge>` in `quiete_native.tsx` (the badge sits over the icon it wraps).
