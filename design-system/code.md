# Code

The ready-to-copy files for the apps are in the **Code** asset group. They are generated from `tokens.json`: when you change a value, regenerate them and copy them into every app.

| File | For | Contents |
| --- | --- | --- |
| `project/assets/Code/quiete.css` | Web | CSS variables for every theme (`data-theme`), spacing, radii, shadows, durations, curves, type classes `q-display`, `q-body`… |
| `project/components/bundle.css` | Web | The components (`q-btn`, `q-card`, `q-field`, `q-chip`, `q-switch`, `q-tabbar`, `q-toast`) and the animations (`q-breath`, `q-press`, `q-exit`, `q-milestone`) |
| `project/assets/Code/quiete_theme.dart` | Flutter | `QTheme.build(...)`, colors `QColors`, `QSpace`, `QRadius`, `QDur`, `QCurves`, `QText`, the `QShadows` and the widgets `QClay` (clay surface), `QPressable` (Press) and `QBreath` (Breath) |
| `project/assets/Code/quiete.tokens.js` | React Native / JS | The same as a JavaScript object, with curves ready for `Easing.bezier` and the clay shadows as strings for `boxShadow` (React Native 0.76+) |

## Web

```html
<html data-theme="gym-yellow">
  <head>
    <link rel="stylesheet" href="quiete.css">
    <link rel="stylesheet" href="bundle.css">
  </head>
  <body class="q-app">
    <main class="q-breath-list">
      <article class="q-card">…</article>
    </main>
    <button class="q-btn q-btn--primary q-btn--block">Start workout</button>
  </body>
</html>
```

- Pick the theme **once**, with `data-theme` on `<html>`.
- In your own CSS always use the variables: `color: var(--ink-muted)`, `padding: var(--space-4)`, `transition: transform var(--dur-base) var(--ease-soft)`.

## Flutter

Add `google_fonts` to `pubspec.yaml`, copy `quiete_theme.dart` into `lib/` and:

```dart
MaterialApp(
  theme: QTheme.build(QAppTheme.gymYellow),
  home: const Home(),
);

// Inside a widget
final c = Theme.of(context).extension<QColors>()!;
Text('80 kg', style: QText.numberXl.copyWith(color: c.ink));

QBreath(
  index: i,
  child: QPressable(
    onTap: open,
    child: QClay(color: c.tintWarm, child: Text('Mushroom risotto')),
  ),
);
```

## React Native

```js
import { quiete } from './quiete.tokens';
import { Easing } from 'react-native-reanimated';

const c = quiete.themes.recipes;
const ease = Easing.bezier(...quiete.easing.soft);

<View style={{ backgroundColor: c.tintCool, borderRadius: quiete.radius.lg, boxShadow: c.shadowClay }} />
```

Load Manrope with `@expo-google-fonts/manrope`. Inset shadows in `boxShadow` work from React Native 0.76 with the New Architecture.

Flutter has no inset shadows: `QClay` simulates them with a gradient (light at the top, shade at the bottom), while the outer shadows come from the tokens.

## One source

Keep these files in one shared place (this repository) and copy them from there into each app. When you change a token, change it here, regenerate the files and update all the apps together.
