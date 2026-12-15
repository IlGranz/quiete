The top bar has no strip: each control is its own clay block floating over the page, like the tab bar at the bottom. The back button is a 44px circle on `surface` (`shadow-clay-sm`) with a chevron in `ink`; the title is a 44px oval on `surface` at the exact center of the bar; an optional action sits on the right as a small Quiete button at 44px height.

**Structure**: `<header class="q-topbar">` with `q-topbar__back` (a `<button>` with a left chevron and an `aria-label`), `q-topbar__title` and an optional `q-topbar__action` (a `q-btn q-btn--sm`, primary or soft). A tab screen has the title only. Padding is `space-2` above and `space-4` on the sides; on devices add the safe area to the top. The bar is sticky and has no background: only its blocks take touches.

**A long title**: the oval never extends under the side blocks. Its room is the width between them, measured with the wider side on both sides so the title stays centered, and the text ends in "…". On the web `bundle.js` measures the wider side block and sets it as `--side` on the bar.

**The page scrolls under it**: the content starts below the blocks (leave the bar's height as top padding, as the tab bar's space at the bottom), then passes under them while scrolling.

**Back circle**: it squashes when pressed (the Press) and gives the light haptic, like a button.

**What you provide**: the title, the back handler (if the screen has a back), the action (if any).

**States**
- normal: the back circle, the title oval and the optional action, each a 44px clay block.
- on: none: it has no on/off state.
- pressed: the back circle squashes (the Press) like a button.
- disabled: none: a bar control that cannot be used is not shown.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- One bar for every screen of the app.
- The screen's title always sits in the title oval, tab screens included (the first tab shows the app's name). Never a big text title at the top of the page instead.
- Short titles, and an action with a short verb ("Fine", "Salva").

**Don't**
- A strip behind the blocks: they float on the page color.
- More than one action.

**React Native**: `<QTopBar title="Allenamento" onBack={router.back} right={<QTopBarAction label="Fine" onPress={done} />} topInset={insets.top} />` in `native/TopBar.tsx`, usable as the `header` option of the Expo Router stacks and tabs. Set `headerTransparent: true` and give the scroll content a top padding of `qTopBarHeight(topInset)`.
