# Code

The code files for the apps are in the **Code** asset group. They are generated from `tokens.json`: when you change a value, regenerate them. Web apps copy them; React Native apps install them as the `quiete` package.

| File | For | Contents |
| --- | --- | --- |
| `project/assets/Code/quiete.css` | Web | CSS variables for every theme (`data-theme`), spacing, radii, shadows, durations, curves, type classes `q-display`, `q-body`… |
| `project/components/bundle.css` | Web | The components (`q-btn`, `q-card`, `q-field`, `q-chip`, `q-switch`, `q-tabbar`, `q-topbar`, `q-toast`, `q-morph`, `q-melt`, `q-segment`, `q-sheet`, `q-blurstack`, `q-finish`, `q-breathe`, `q-themeswitch`) and the animations (`q-breath`, `q-press`, `q-exit`, `q-milestone`) |
| `project/components/bundle.js` | Web | `window.Quiete`: the behaviors of the field, loading button, delete button, segment, tab bar, bottom sheet, blur stack, finish wave, breathe loader and theme switch, plus the haptics (`Quiete.haptic`) and the Page move (`Quiete.page`). No dependencies; written by hand |
| `project/assets/Code/quiete_native.tsx` and `native/` | React Native (Expo) | Written by hand. `quiete_native.tsx` is the package's only entry point: it re-exports the public API from `native/`, one file per component (`Button.tsx`, `Sheet.tsx`, …) plus the shared parts (`theme.tsx`: tokens, provider, `useQ`, type; `haptics.ts`; `transitions.ts`; `clay.tsx`; `choice.ts`; `icons.tsx`; `Fluid.tsx`, the pill shared by segment and tab bar). Apps import only from `quiete`. Exports: `QuieteProvider` / `useQ()`, `qHaptic`, `useQTransitions`, `qText`, `QButton`, `QCard`, `QHalo`, `QChip`, `QSwitch`, `QToast`, `QField`, `QSegment`, `QRadioGroup` / `QRadio`, `QSlider`, `QSelect`, `QDialog`, `QProgress`, `QDivider`, `QText`, `QStack`, `QTabBar`, `QFloatingTabBar` / `qTabBarSpace`, `QTopBar` / `QTopBarAction` / `qTopBarHeight` (back, title and action, each in its own floating clay block, no background; `qTopBarHeight` is the top padding to leave), `QLoadingButton`, `QUnfold` (the Unfold move: wrap anything that appears or changes height inside a card, `<QUnfold show={!!text}>…</QUnfold>`; its clip reaches `space-5` past the sides and bottom so clay shadows are not cut; in a stack with a gap put the spacing inside it, `style={{ paddingTop: S[3] }}`, or a hidden one still takes the gap), `QDeleteButton`, `QSheet`, `QBlurStack`, `QFinishWave`, `QBreathe`, `qClay` / `QClayInset` (a clay shadow split into its drop shadow and its inset, which goes on its own hardware layer: Android otherwise re-blurs inset shadows on every frame) |
| `project/assets/Code/quiete_theme.dart` | Flutter (frozen) | `QTheme.build(...)`, colors `QColors`, `QSpace`, `QRadius`, `QDur`, `QCurves`, `QText`, the `QShadows` and the widgets `QClay` (clay surface), `QPressable` (Press) and `QBreath` (Breath) |
| `project/assets/Code/quiete_widgets.dart` | Flutter (frozen) | Written by hand, next to the theme: `QField`, `QGround`, `QMorphButton`, `QMeltDelete`, `QSegment`, `QTabBar`, `showQSheet`, `QBlurStack`, `QFinishWave`, `QBreathe`, `QThemeReveal` |
| `project/assets/Code/quiete.tokens.js` | React Native / JS | The same as a JavaScript object, with curves ready for `Easing.bezier` and the clay shadows as strings for `boxShadow` (React Native 0.76+) |

## Web

```html
<html data-theme="gym-yellow">
  <head>
    <link rel="stylesheet" href="quiete.css">
    <link rel="stylesheet" href="bundle.css">
    <script src="bundle.js" defer></script>
  </head>
  <body class="q-app">
    <main class="q-breath-list">
      <article class="q-card">…</article>
    </main>
    <label class="q-field">
      <input class="q-field__input" placeholder="e.g. 100">
      <span class="q-field__label">Weight (kg)</span>
    </label>
    <button class="q-btn q-btn--primary q-btn--block">Start workout</button>
  </body>
</html>
```

- Pick the theme **once**, with `data-theme` on `<html>`.
- `bundle.js` wires what is already in the page when it loads; after you add markup, call `Quiete.mount(container)`.
- In your own CSS always use the variables: `color: var(--ink-muted)`, `padding: var(--space-4)`, `transition: transform var(--dur-base) var(--ease-soft)`.

## Flutter (frozen)

React Native is now the native stack of the Quiete apps: the Flutter files stay here as they are but are no longer updated, and new components are not added to them.

Add `google_fonts` to `pubspec.yaml`, copy `quiete_theme.dart` and `quiete_widgets.dart` into `lib/` and:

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

QGround(
  color: c.surface, // inside a card: the field label cuts the border with this color
  child: QField(label: 'Weight (kg)', keyboardType: TextInputType.number),
);
QMorphButton(label: 'Save workout', doneText: 'Saved', onPressed: save);
```

## React Native

The native stack of the Quiete apps (Expo; the same code runs on Android, iOS and the web). Install the `quiete` package from the repository, pinned to a release tag (it ships `quiete_native.tsx`, the `native/` folder and `quiete.tokens.js` as source), and the native modules they use:

```sh
npm i github:IlGranz/quiete#v0.5.4
npx expo install react-native-reanimated react-native-worklets @shopify/react-native-skia expo-blur expo-haptics expo-font @expo-google-fonts/manrope
```

They are native modules: run the app with a development build (`npx expo run:android`, or EAS Build), not Expo Go. On the web, load Skia's CanvasKit before the app (`LoadSkiaWeb` from `@shopify/react-native-skia/lib/module/web`, with `canvaskit.wasm` served from the site root).

```tsx
import { useFonts } from 'expo-font';
import { QuieteProvider, quieteFonts, useQ, qText, QCard, QField, QLoadingButton, QTabBar } from 'quiete';

export default function App() {
  const [loaded] = useFonts(quieteFonts);
  if (!loaded) return null;
  return (
    <QuieteProvider theme="gymYellow">
      <Home />
    </QuieteProvider>
  );
}

function Home() {
  const { c } = useQ();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, padding: 16, gap: 16 }}>
      <Text style={[qText.title1, { color: c.ink }]}>Push day</Text>
      <QCard title="Bench press" meta="4 sets × 8">
        <QField label="Weight (kg)" value={w} onChangeText={setW} keyboardType="decimal-pad" />
      </QCard>
      <QLoadingButton label="Save workout" doneText="Saved" onPress={save} />
    </View>
  );
}
```

- Pick the theme **once**, with `QuieteProvider`; read colors with `useQ().c` and the other tokens from `qTokens` (or `quiete` in `quiete.tokens.js`).
- Text: `qText.body`, `qText.headline`… already carry Manrope; for another weight use `qFont('700')` (custom fonts pick the weight by family name, not by `fontWeight`).
- Curves: `qEase.soft`, `qEase.settle`… for Reanimated's `withTiming`. Reduced motion is read for you (`useQ().reduce`).
- Haptics: the components play their own. For your own controls call `useQ().haptic('light')` (or `'selection'`, `'medium'`, `'success'`…), or pass `haptic` to `QPressable` and `QButton`. The button that plays `QFinishWave` gets `haptic={null}`: the wave plays `success` itself. `<QuieteProvider haptics={false}>` turns them all off, for an in-app setting.
- Page transitions: `const { stack, tabs } = useQTransitions();` then `<Stack screenOptions={{ ...stack, … }}>` and `<Tabs screenOptions={{ ...tabs, … }}>`.
- Clay shadows are strings for `boxShadow` (inset included), from React Native 0.76 with the New Architecture.
- Differences from the web: the fluid pill blurs with the `filter` style, which works on the web and on Android 12+ only (elsewhere it just squashes), and the blur stack moves without motion blur. The theme reveal is not included (one theme per app).

**Android builds on Windows.** Reanimated and Skia generate C++ build paths longer than 260 characters. Turning on Windows long paths is not enough: the Android SDK's default CMake 3.22.1 ships ninja 1.10, which cannot handle them, and the build fails after several minutes in `buildCMakeRelWithDebInfo` with `ninja: error: mkdir(...): No such file or directory`. Install CMake 3.31.6 or newer from the SDK Manager (ninja 1.12) and point the build at it in `android/local.properties`, with forward slashes (backslashes need escaping there):

```properties
sdk.dir=C:/Users/<you>/AppData/Local/Android/Sdk
cmake.dir=C:/Users/<you>/AppData/Local/Android/Sdk/cmake/3.31.6
```

`npx expo prebuild --clean` deletes this file, so write it again after every prebuild, before building. Windows long paths must be on too (`LongPathsEnabled` = 1 under `HKLM\SYSTEM\CurrentControlSet\Control\FileSystem`).

Flutter has no inset shadows: `QClay` simulates them with a gradient (light at the top, shade at the bottom), while the outer shadows come from the tokens.

## One source

Keep these files in one shared place (this repository). Web apps copy them from here; React Native apps install the `quiete` package from a Git tag. When you change a token, change it here, regenerate the files, release a new package version and update all the apps together.
