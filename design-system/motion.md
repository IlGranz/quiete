# Motion

Motion is Quiete's signature: it is what makes two apps with opposite colors feel like siblings. The rules are few and apply everywhere.

## Rules

1. **It starts from the gesture.** Every animation begins where the user touched: the drop spreads from the finger, the card opens from where it was, the toast rises from the edge near the thumb.
2. **It settles gently.** The default curve is `ease-soft` (starts decisively, arrives very slowly). No `linear`, no showy bounces: the most allowed is the hint of overshoot of `ease-settle`.
3. **Exits are faster than entrances.** Exit = about 60% of the entrance duration, with `ease-exit`. What leaves should not keep you waiting.
4. **Bigger means slower.** Icons `dur-quick`, chips and switches `dur-base`, sheets and pages `dur-slow`, celebrations `dur-gentle`.
5. **One thing at a time.** At most one "hero" animation at a time; everything else waits or follows in a stagger.
6. **Reduce motion.** With `prefers-reduced-motion` (or `MediaQuery.disableAnimations` in Flutter) drop movement, scaling and blur: only `dur-quick` fades remain.

## The moves

| Move | When | What happens | Duration · curve |
| --- | --- | --- | --- |
| **Breath** | An element enters the scene | It rises 12px, goes from blurred (6px) to sharp and from transparent to opaque. In a list: staggered by `stagger`, at most 8 items, the rest enter together | `dur-slow` · `ease-soft` |
| **Press** | Something tappable is touched | It squashes like clay (wider and lower, scale 1.02 × 0.94) and its shadow turns from outer to inner (`shadow-clay-pressed`); on release it puffs back up with a hint of overshoot | down `dur-instant` · `ease-soft`; up `dur-base` · `ease-settle` |
| **Drop** | A choice turns on (chip, completed set, favourite) | The `accent-soft` or `accent` color spreads like an ink drop from the point that was touched | `dur-slow` · `ease-soft` |
| **Slide** | The selection in a group changes (tabs, segments) | The pill indicator slides to the new item, stretching a little halfway, like a drop moving | `dur-base` · `ease-glide` |
| **Expand** | A card's detail opens | The card grows into the page (same shape, radius going from `radius-lg` to 0); the new content then enters with the Breath | `dur-slow` · `ease-glide` |
| **Milestone** | Something important is completed (workout finished, recipe saved, record) | The check mark draws itself, a soft wave spreads and fades, the badge puffs up, numbers count up to the final value | `dur-gentle` · `ease-soft` (check with `ease-settle`) |

| **Rise** | A text field gets focus or text | Its label rises letter by letter onto the border, shrinking from 16px to 13px; each letter starts a moment after the one before (35ms apart at most) | `dur-letter` per letter · `ease-soft` |
| **Morph** | A button starts an action that takes a moment | The pill narrows to a circle with a breathing spinner, then draws a check or an alert, then grows back to its label | `dur-slow` · `ease-glide`; check `ease-settle` |
| **Melt** | A destructive action asks for confirmation | The button slides aside and darkens, a round close button grows out of its end and pulls away on a clay bridge that snaps | `dur-slow` · `ease-settle` |
| **Crossover** | The selection in a segmented control changes | The pill slides and the labels change color exactly where its edge passes, letter by letter, with no fade | `dur-base` · `ease-glide` |
| **Sheet** | A short task comes up from the bottom | It rises with a very long soft landing, follows the finger when dragged, springs its height to each page | in `dur-gentle`, out `dur-slow` · `ease-sheet` |
| **Blur** | Items are added to a short list | The new item flies out of the add button; everything that moves is blurred vertically in proportion to its speed | `dur-gentle` × 0.8 · `ease-soft` |
| **Glass wave** | Something big is finished (a week, a plan) | A frosted glass band sweeps across, the tiles ripple as it passes, a haze stays under the summary card | `dur-gentle` × 1.4 · `ease-soft` |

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

In React Native (Reanimated) the same curves are `Easing.bezier(0.22, 1, 0.36, 1)` and so on: they are in `quiete.tokens.js`.

## On the web

`project/components/bundle.css` already contains ready-made classes:

- `q-breath` makes an element enter with the Breath; put `q-breath-list` on a container and its children enter in a stagger.
- `q-press` gives the Press to any tappable element (buttons, cards and chips already have it).
- The Drop works by setting `--x` and `--y` (the touched point) and the `is-on` class: see the Chip.
- `q-exit` plays the exit; `q-milestone` wraps the completion badge.
- The Expand uses the View Transitions API (`document.startViewTransition`) with the same `view-transition-name` on the card and on the page header.
- Rise, Morph, Melt, Crossover, Sheet, Blur and Glass wave need `project/components/bundle.js` (no dependencies): `Quiete.mount()` wires fields, delete buttons, segments and glass waves it finds; `Quiete.morph()`, `Quiete.sheet()` and `Quiete.blurStack()` return small controllers. See each component's page.

## In Flutter

- Breath: the `QBreath` widget in `quiete_theme.dart` (pass `index` for a staggered list), or the `flutter_animate` package: `.animate().fadeIn().slideY(begin: 0.05).blur(begin: Offset(6, 6))` with `curve: QCurves.soft, duration: QDur.slow`, and `.animate(interval: QDur.stagger)` on lists.
- Press: the `QPressable` widget in `quiete_theme.dart` (squashes 1.02 × 0.94 on `onTapDown`, puffs back with `QCurves.settle`).
- Expand: `Hero` with a `flightShuttleBuilder` and a `PageRouteBuilder` at `QDur.slow`, or the `animations` package (`OpenContainer`).
- Slide: `AnimatedAlign` on the indicator with `QCurves.glide`.
- Rise, Morph, Melt, Crossover, Sheet, Blur and Glass wave: `QField`, `QMorphButton`, `QMeltDelete`, `QSegment`, `showQSheet`, `QBlurStack` and `QGlassWave` in `quiete_widgets.dart`.
