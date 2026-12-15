# Motion

Motion is Quiete's signature: it is what makes two apps with opposite colors feel like siblings. The rules are few and apply everywhere.

## Rules

1. **It starts from the gesture.** Every animation begins where the user touched: the drop spreads from the finger, the card opens from where it was, the toast rises from the edge near the thumb.
2. **It settles gently.** The default curve is `ease-soft` (starts decisively, arrives very slowly). No `linear`, no showy bounces: the most allowed is the hint of overshoot of `ease-settle`.
3. **Exits are faster than entrances.** Exit = about 60% of the entrance duration, with `ease-exit`. What leaves should not keep you waiting.
4. **Bigger means slower.** Icons `dur-quick`, chips and switches `dur-base`, sheets and pages `dur-slow`, celebrations `dur-gentle`.
5. **Every change of page moves.** Going to another page or screen, or to another tab, always plays the **Page** move: never a hard cut. Pages are the one place where the platform runs both pages on its own clock, so on Android the native stack uses the system's timing.
6. **One thing at a time.** At most one "hero" animation at a time; everything else waits or follows in a stagger.
7. **Moves come with a haptic.** A touch that starts a move also gives the haptic of its kind (see **Haptics** in the brand book); motion that runs on its own stays silent.
8. **Reduce motion.** With `prefers-reduced-motion` (or `MediaQuery.disableAnimations` in Flutter) drop movement, scaling and blur: only `dur-quick` fades remain.

## The moves

| Move | When | What happens | Duration · curve |
| --- | --- | --- | --- |
| **Breath** | An element enters the scene | It rises 12px, goes from blurred (6px) to sharp and from transparent to opaque. In a list: staggered by `stagger`, at most 8 items, the rest enter together | `dur-slow` · `ease-soft` |
| **Press** | Something tappable is touched | It squashes like clay (wider and lower, scale 1.02 × 0.94) and its shadow turns from outer to inner (`shadow-clay-pressed`); on release it puffs back up with a hint of overshoot | down `dur-instant` · `ease-soft`; up `dur-base` · `ease-settle` |
| **Drop** | A choice turns on (chip, completed set, favourite) | The `accent-soft` or `accent` color spreads like an ink drop from the point that was touched | `dur-slow` · `ease-soft` |
| **Fluid** | The selection in a tab bar or segmented control changes | The pill sets off slowly, speeds up and lands softly; on the way it blurs a little (up to 5px) and squashes, then comes back sharp as it lands. The two labels involved blur with it, and the label colors swap exactly where the pill passes. A held item sinks to 0.96 | `dur-gentle` · `ease-fluid` |
| **Expand** | A card's detail opens | The card grows into the page (same shape, radius going from `radius-lg` to 0); the new content then enters with the Breath | `dur-slow` · `ease-glide` |
| **Milestone** | Something important is completed (workout finished, recipe saved, record) | The check mark draws itself, a soft wave spreads and fades, the badge puffs up, numbers count up to the final value | `dur-gentle` · `ease-soft` (check with `ease-settle`) |
| **Halo** | A card's task is complete (every set of an exercise, every item of a list) | An accent glow breathes in behind the card once, then settles into a faint steady halo that stays while it is complete; it fades out if the task is reopened. Calm on purpose: the loud moment stays the Finish wave | in `dur-slow` · `ease-soft`, settle `dur-gentle` · `ease-fluid`, out `dur-base` |
| **Rise** | A text field gets focus or text | Its label rises letter by letter onto the border, shrinking from 16px to 13px; each letter starts a moment after the one before (35ms apart at most) | `dur-letter` per letter · `ease-soft` |
| **Morph** | A button starts an action that takes a moment | The pill narrows to a circle holding a small Breathe particle cloud, then draws a check or an alert, then grows back to its label | `dur-slow` · `ease-glide`; check `ease-settle` |
| **Unfold** | Something appears, disappears or changes height inside a card (a status line, a result, a hint, an error, a button): every card, every time | It takes no room while hidden. Its room opens from 0 to its height while it slides down `space-2` and fades in, so the card grows smoothly and never jumps; it closes the same way in reverse. Reduced motion: the room jumps, the content only fades in `dur-quick` | `dur-base` · `ease-soft` |
| **Melt** | A destructive action asks for confirmation | The danger pill slides left and turns dark; a round close button melts out of its right end on a gooey bridge whose neck thins to nothing, and comes clean away. A press shrinks only the touched shape to 0.95 | `dur-slow` · `ease-settle`; color 300ms |
| **Sheet** | A short task comes up from the bottom | It rises with a very long soft landing and follows the finger 1:1; let go past 100px (or with a flick) and it closes, otherwise it springs back. Its pages scroll sideways and its height follows the page in view | in `dur-gentle`, out `dur-slow` · `ease-sheet` |
| **Blur** | Items are added to a short list | The new item flies out of the add button; everything that moves is blurred vertically in proportion to its speed | `dur-gentle` × 0.8 · `ease-soft` |
| **Finish wave** | Something big is finished (a workout, a week, a plan) | A soft iridescent aura lights up on the pressed button, then a wave rolls out of it over the whole screen, setting off at once and gathering speed, with a pastel spectral edge on its front and a dark frosted haze behind; the summary breathes in line by line | aura `dur-base`, wave after `dur-instant`, `dur-gentle` × 1.9 |
| **Breathe** | Something loads for more than half a second | A cloud of particles on a slowly turning sphere breathes in and out (one breath every 4.2 s) while ripples travel over it | continuous |
| **Page** | The page or screen changes | Stack: the new page rises 12px and fades in over the old one, which sinks 6px and fades out faster; going back plays it in reverse. Tabs: the new tab slides 24px in from the side of its tab and fades in while the old one leaves the other way, travelling with the fluid pill. Reduced motion: a `dur-quick` fade | in `dur-slow` · `ease-soft`; out `dur-slow` × 0.6 · `ease-exit` |
| **Reveal** | The theme changes | The new theme opens as a circle out of the pressed button; its icon turns into the other one | `dur-gentle` × 0.8 · `ease-fluid` |

Exits for every move: down 6px and fade out, no blur, in `dur-base` · `ease-exit`.

## Exact values

| Token | Value | CSS | Flutter |
| --- | --- | --- | --- |
| `dur-instant` | 100ms | `var(--dur-instant)` | `QDur.instant` |
| `dur-quick` | 180ms | `var(--dur-quick)` | `QDur.quick` |
| `dur-base` | 320ms | `var(--dur-base)` | `QDur.base` |
| `dur-slow` | 520ms | `var(--dur-slow)` | `QDur.slow` |
| `dur-gentle` | 900ms | `var(--dur-gentle)` | `QDur.gentle` |
| `dur-letter` | 260ms | `var(--dur-letter)` | `QDur.letter` |
| `stagger` | 45ms | `var(--stagger)` | `QDur.stagger` |
| `ease-soft` | cubic-bezier(0.22, 1, 0.36, 1) | `var(--ease-soft)` | `QCurves.soft` |
| `ease-glide` | cubic-bezier(0.65, 0, 0.35, 1) | `var(--ease-glide)` | `QCurves.glide` |
| `ease-settle` | cubic-bezier(0.34, 1.4, 0.64, 1) | `var(--ease-settle)` | `QCurves.settle` |
| `ease-exit` | cubic-bezier(0.55, 0, 0.75, 0.2) | `var(--ease-exit)` | `QCurves.exit` |
| `ease-sheet` | cubic-bezier(0.32, 0.72, 0, 1) | `var(--ease-sheet)` | `QCurves.sheet` |
| `ease-fluid` | cubic-bezier(0.4, 0, 0.2, 1) | `var(--ease-fluid)` | `QCurves.fluid` |

In React Native (Reanimated) the same curves are `Easing.bezier(0.22, 1, 0.36, 1)` and so on: they are in `quiete.tokens.js`.

## On the web

`project/components/bundle.css` already contains ready-made classes:

- `q-breath` makes an element enter with the Breath; put `q-breath-list` on a container and its children enter in a stagger.
- `q-press` gives the Press to any tappable element (buttons, cards and chips already have it).
- The Drop works by setting `--x` and `--y` (the touched point) and the `is-on` class: see the Chip.
- `q-exit` plays the exit; `q-milestone` wraps the completion badge.
- The Page needs nothing for links between pages of a site: `bundle.css` opts them into cross-document view transitions (`@view-transition`). In a single-page app wrap the change in `Quiete.page(function () { /* render the new page */ })`.
- The Expand uses the View Transitions API (`document.startViewTransition`) with the same `view-transition-name` on the card and on the page header.
- Fluid, Rise, Morph, Melt, Sheet, Blur, Finish wave, Breathe and Reveal need `project/components/bundle.js` (no dependencies): `Quiete.mount()` wires the fields, delete buttons, segments, tab bars, finish waves, loaders and theme buttons it finds; `Quiete.morph()`, `Quiete.sheet()`, `Quiete.blurStack()` and `Quiete.finish()` return small controllers and `Quiete.theme(name, button)` switches the theme. See each component's page.

## In React Native

- Everything is in `quiete_native.tsx` (the code in `native/`, one file per component), on Reanimated with the same durations (`qTokens.duration`) and curves (`qEase`): the Press is `QPressable` (also inside `QButton`, `QCard`), Fluid is `QTabBar` / `QSegment`, Rise is `QField`, Morph is `QLoadingButton`, Unfold is `QUnfold` (also used by the loading button's status line), Melt is `QDeleteButton`, Sheet is `QSheet`, Blur is `QBlurStack`, Finish wave is `QFinishWave`, Breathe is `QBreathe`. Skia draws the Breathe cloud, the Melt and the Finish wave.
- Page: spread `useQTransitions()` into the navigators' `screenOptions` (`<Stack screenOptions={{ ...stack }}>`, `<Tabs screenOptions={{ ...tabs }}>`, from Expo Router or React Navigation). The stack uses the native `fade_from_bottom` (`dur-slow` on iOS, the system's timing on Android); the tabs use a `shift` with Quiete's own timing and curve.
- Breath on a list: Reanimated's `FadeInDown.duration(qTokens.duration.slow).easing(qEase.soft)` with `.delay(i * qTokens.duration.stagger)`.
- Fluid blurs with the `filter` style (web and Android 12+ only; elsewhere it just squashes). Blur moves without motion blur: React Native has no cheap motion blur for views.
- Reduced motion comes from `useReducedMotion()` (`useQ().reduce`): the components drop movement and keep short fades.

## In Flutter (frozen, no longer updated)

- Breath: the `QBreath` widget in `quiete_theme.dart` (pass `index` for a staggered list), or the `flutter_animate` package: `.animate().fadeIn().slideY(begin: 0.05).blur(begin: Offset(6, 6))` with `curve: QCurves.soft, duration: QDur.slow`, and `.animate(interval: QDur.stagger)` on lists.
- Press: the `QPressable` widget in `quiete_theme.dart` (squashes 1.02 × 0.94 on `onTapDown`, puffs back with `QCurves.settle`).
- Expand: `Hero` with a `flightShuttleBuilder` and a `PageRouteBuilder` at `QDur.slow`, or the `animations` package (`OpenContainer`).
- Fluid, Rise, Morph, Melt, Sheet, Blur, Finish wave, Breathe and Reveal: `QTabBar` / `QSegment`, `QField`, `QMorphButton`, `QMeltDelete`, `showQSheet`, `QBlurStack`, `QFinishWave`, `QBreathe` and `QThemeReveal` in `quiete_widgets.dart`.
