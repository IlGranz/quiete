The theme switch changes the whole app between Recipes and Gym (or between the Gym colors). The new theme opens as a circle out of the button that was pressed, so the change has a clear origin.

**Structure**: a round `q-themeswitch` button holding two 22px Lucide icons, `q-themeswitch__recipes` (leaf) and `q-themeswitch__gym` (dumbbell), with `data-q-themes="recipes gym-yellow"` (the list it cycles through) and an `aria-label`. Any button with `data-q-theme="gym-blue"` switches straight to that theme. From code: `Quiete.theme('gym-yellow', buttonElement)`. It sets `data-theme` on `<html>` and fires `q-theme`.

**Motion: the circular reveal.** The new theme grows as a circle from the button's centre to the farthest corner in `dur-gentle` × 0.8 on `ease-fluid`: it sets off slowly and speeds up. The old icon turns away (−90°, scale 0.4) while the other one turns in with `ease-settle`. It uses the View Transitions API; where that is missing, or with reduced motion, the theme simply changes.

**States**
- normal: a round clay button with the icon of the current theme.
- on: none: it cycles between themes, there is no on/off.
- pressed: the Press squash.
- disabled: none: always available.
- focus: the global focus ring (3px `focus`, 2px offset), shown for keyboard focus only.
- error: none: it has no error state.
- loading: none: it never waits for anything.
- empty: none: it has nothing to be empty of.

**Do**
- Put it in a fixed place (the top bar, the settings screen).
- Save the choice and apply it before the first paint on the next launch.

**Don't**
- Switch themes on its own (by time of day) with the reveal: the circle is the answer to a tap.

**Credits**: inspired by the "Telegram theme switch" and "theme canvas animation" demos by Enzo Manuel Mangano (reactiive.io); the code here is written from scratch.

**React Native**: not included. Each app has one fixed theme, so the reveal belongs to places that show several themes, like this design system's preview page.

**Flutter** (frozen, no longer updated): `QThemeReveal` in `quiete_widgets.dart`: `MaterialApp(builder: (context, child) => QThemeReveal(child: child!))`, then `QThemeReveal.of(context).switchTo(() => setState(() => theme = QAppTheme.gymYellow), from: buttonKey)`. It snapshots the screen, applies the new theme underneath and opens a growing hole in the snapshot.
