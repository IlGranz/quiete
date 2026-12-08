# Animazioni

Il movimento è la firma di Quiete: è la cosa che fa sembrare sorelle due app con colori opposti. Le regole sono poche e valgono ovunque.

## Le regole

1. **Nasce dal gesto.** Ogni animazione parte da dove l'utente ha toccato: la goccia si allarga dal dito, la card si apre da dov'era, il toast sale dal bordo vicino al pollice.
2. **Si posa piano.** La curva di default è `ease-soft` (parte decisa, arriva lentissima). Niente `linear`, niente rimbalzi vistosi: il massimo è il filo di overshoot di `ease-settle`.
3. **Le uscite sono più veloci delle entrate.** Uscita = circa 60% della durata d'entrata, con `ease-exit`. Quello che se ne va non deve farsi aspettare.
4. **Più grande, più lento.** Icona `dur-quick`, chip e switch `dur-base`, sheet e pagine `dur-slow`, celebrazioni `dur-gentle`.
5. **Una cosa alla volta.** Al massimo un'animazione "protagonista" per volta; il resto aspetta o si muove in cascata.
6. **Riduci movimento.** Con `prefers-reduced-motion` (o `MediaQuery.disableAnimations` in Flutter) togli spostamenti, scale e sfocature: restano solo le dissolvenze in `dur-quick`.

## Le sei mosse

| Mossa | Quando | Cosa succede | Durata · curva |
| --- | --- | --- | --- |
| **Respiro** | Un elemento entra in scena | Sale di 12px, passa da sfocato (6px) a nitido e da trasparente a pieno. In lista: cascata di `stagger`, massimo 8 elementi, gli altri entrano insieme | `dur-slow` · `ease-soft` |
| **Pressione** | Si tocca qualcosa di toccabile | Si schiaccia come plastilina (più largo e più basso, scala 1.02 × 0.94) e l'ombra passa da esterna a interna (`shadow-clay-pressed`); al rilascio si rigonfia con un filo di overshoot | giù `dur-instant` · `ease-soft`; su `dur-base` · `ease-settle` |
| **Goccia** | Si accende una scelta (chip, serie completata, preferito) | Il colore `accent-soft` o `accent` si allarga come una goccia d'inchiostro a partire dal punto toccato | `dur-slow` · `ease-soft` |
| **Scivolo** | Cambia la selezione in un gruppo (tab, segmenti) | L'indicatore a pillola scivola verso la nuova voce allungandosi un po' a metà strada, come una goccia che si sposta | `dur-base` · `ease-glide` |
| **Espansione** | Si apre il dettaglio di una card | La card cresce fino a diventare la pagina (stessa forma, raggio che passa da `radius-lg` a 0); il contenuto nuovo entra poi con il Respiro | `dur-slow` · `ease-glide` |
| **Traguardo** | Si completa qualcosa di importante (allenamento finito, ricetta salvata, record) | La spunta si disegna col tratto, un'onda tenue si allarga e svanisce, i numeri contano fino al valore finale | `dur-gentle` · `ease-soft` (spunta con `ease-settle`) |

Le uscite di tutte le mosse: scendono di 6px e svaniscono, senza sfocatura, in `dur-base` · `ease-exit`.

## Valori esatti

| Token | Valore | CSS | Flutter |
| --- | --- | --- | --- |
| `dur-instant` | 100ms | `var(--dur-instant)` | `QDur.instant` |
| `dur-quick` | 180ms | `var(--dur-quick)` | `QDur.quick` |
| `dur-base` | 320ms | `var(--dur-base)` | `QDur.base` |
| `dur-slow` | 520ms | `var(--dur-slow)` | `QDur.slow` |
| `dur-gentle` | 900ms | `var(--dur-gentle)` | `QDur.gentle` |
| `stagger` | 45ms | `var(--stagger)` | `QDur.stagger` |
| `ease-soft` | cubic-bezier(0.22, 1, 0.36, 1) | `var(--ease-soft)` | `QCurves.soft` |
| `ease-glide` | cubic-bezier(0.65, 0, 0.35, 1) | `var(--ease-glide)` | `QCurves.glide` |
| `ease-settle` | cubic-bezier(0.34, 1.4, 0.64, 1) | `var(--ease-settle)` | `QCurves.settle` |
| `ease-exit` | cubic-bezier(0.55, 0, 0.75, 0.2) | `var(--ease-exit)` | `QCurves.exit` |

In React Native (Reanimated) le stesse curve sono `Easing.bezier(0.22, 1, 0.36, 1)` e così via: sono nel file `quiete.tokens.js`.

## Come usarle sul web

`project/components/bundle.css` contiene già le classi pronte:

- `q-respiro` su un elemento lo fa entrare col Respiro; mettila sul contenitore come `q-respiro-lista` e i figli entrano in cascata.
- `q-press` dà la Pressione a qualunque elemento toccabile (i bottoni ce l'hanno già).
- La Goccia si fa impostando `--x` e `--y` (il punto toccato) e la classe `is-on`: vedi la Chip.
- L'Espansione usa la View Transitions API (`document.startViewTransition`) con `view-transition-name` uguale sulla card e sulla testata della pagina.

## In Flutter

- Respiro: `AnimatedOpacity` + `AnimatedSlide` + `ImageFiltered` (blur) con `QCurves.soft`, oppure il pacchetto `flutter_animate`: `.animate().fadeIn().slideY(begin: 0.05).blur(begin: Offset(6, 6))` con `curve: QCurves.soft, duration: QDur.slow`, e `.animate(interval: QDur.stagger)` sulle liste.
- Pressione: il widget `QPressable` di `quiete_theme.dart` (schiaccia 1.02 × 0.94 su `onTapDown`, rigonfia con `QCurves.settle`).
- Espansione: `Hero` con `flightShuttleBuilder` e `PageRouteBuilder` a `QDur.slow`, oppure il pacchetto `animations` (`OpenContainer`).
- Scivolo: `AnimatedAlign` dell'indicatore con `QCurves.glide`.
