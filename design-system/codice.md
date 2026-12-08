# Codice

I file pronti da copiare nelle app sono nel gruppo di asset **Codice**. Sono generati da `tokens.json`: se cambi un valore qui, rigenera i file e ricopiali in tutte le app.

| File | Per | Cosa contiene |
| --- | --- | --- |
| `project/assets/Codice/quiete.css` | Web | Variabili CSS di tutti i temi (`data-theme`), spaziature, raggi, durate, curve, classi tipografiche `q-display`, `q-body`… |
| `project/components/bundle.css` | Web | I componenti (`q-btn`, `q-card`, `q-field`, `q-chip`, `q-switch`, `q-tabbar`, `q-toast`) e le animazioni (`q-respiro`, `q-press`, `q-esci`, `q-traguardo`) |
| `project/assets/Codice/quiete_theme.dart` | Flutter | `QTheme.build(...)`, colori `QColors`, `QSpace`, `QRadius`, `QDur`, `QCurves`, `QText`, le ombre `QShadows` e i widget `QClay` (superficie di plastilina), `QPressable` (Pressione) e `QRespiro` (Respiro) |
| `project/assets/Codice/quiete.tokens.js` | React Native / JS | Lo stesso, come oggetto JavaScript, con le curve pronte per `Easing.bezier` e le ombre clay come stringhe per `boxShadow` (React Native 0.76+) |

## Web

```html
<html data-theme="palestra-giallo">
  <head>
    <link rel="stylesheet" href="quiete.css">
    <link rel="stylesheet" href="bundle.css">
  </head>
  <body class="q-app">
    <main class="q-respiro-lista">
      <article class="q-card">…</article>
    </main>
    <button class="q-btn q-btn--primary q-btn--block">Inizia l'allenamento</button>
  </body>
</html>
```

- Il tema si sceglie **una volta**, con `data-theme` su `<html>`.
- Nel tuo CSS usa sempre le variabili: `color: var(--ink-muted)`, `padding: var(--space-4)`, `transition: transform var(--dur-base) var(--ease-soft)`.

## Flutter

Aggiungi `google_fonts` al `pubspec.yaml`, copia `quiete_theme.dart` in `lib/` e:

```dart
MaterialApp(
  theme: QTheme.build(QAppTheme.palestraGiallo),
  home: const Home(),
);

// In un widget
final c = Theme.of(context).extension<QColors>()!;
Text('80 kg', style: QText.numberXl.copyWith(color: c.ink));

QRespiro(
  index: i,
  child: QPressable(
    onTap: apri,
    child: QClay(color: c.tintWarm, child: Text('Risotto ai funghi')),
  ),
);
```

## React Native

```js
import { quiete } from './quiete.tokens';
import { Easing } from 'react-native-reanimated';

const c = quiete.themes.ricette;
const ease = Easing.bezier(...quiete.easing.soft);

<View style={{ backgroundColor: c.tintCool, borderRadius: quiete.radius.lg, boxShadow: c.shadowClay }} />
```

Carica Manrope con `@expo-google-fonts/manrope`. Le ombre interne di `boxShadow` funzionano dalla 0.76 con la New Architecture.

In Flutter le ombre interne non esistono: `QClay` le simula con una sfumatura (luce in alto, ombra in basso), mentre le ombre esterne vengono dai token.

## Una sola fonte

Tieni una cartella condivisa (o un piccolo repository "quiete") con questi file e copiali da lì in ogni app. Se modifichi un token, modificalo qui nel design system, rigenera i file e aggiorna tutte le app insieme.
