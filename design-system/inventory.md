# Inventory: what the apps use, what Quiete ships

Written for 0.4.0 (December 2026). Quiete was distilled from three sources, and this file lines each
element of those sources up against what Quiete ships, so a gap shows up here before it shows up
in an app. `scripts/check-coverage.js` keeps the shipped part complete (README, preview, gallery
section, web class, native export, required states); this file records where each piece came from.

Sources:
- **PWA**: the first Pasti e spesa, a single-file web app (`index.html` in the meals-and-groceries
  repo history, before the native app).
- **Pasti e spesa**: the native app (`src/components/ui.tsx` before 0.4.0 held the pieces Quiete
  lacked).
- **Gym**: the gym tracker app (`src/components`, `src/app`).

## Elements, side by side

| Element | PWA | Pasti e spesa (before) | Gym | Quiete 0.3.1 | Quiete 0.4.0 |
|---|---|---|---|---|---|
| Stepper − value + | `.ctr`: 44px circles, − always enabled, clamped at 0, no max | `Contatore`: 44px clay buttons, at 0 only + shows, no max | 3 hand-made steppers: − disabled at the minimum (sets 1, rest 15 s), no max | **missing** | `QStepper` / `.q-stepper`: min, max, step; at a limit the button is disabled; `collapse` hides − at the minimum |
| + and − icons | inline SVG, stroke 2.6 | Lucide Plus/Minus 1.75 | Ionicons add/remove | `Plus` drawn inside BlurStack only | `QIconButton icon="plus" \| "minus"`, drawn like the BlurStack plus |
| Check box | native checkbox, 24px | `Casella`: 28px, radius-sm; on = accent-soft, pressed clay, accent-ink check | done tick: 40px round; on = accent-soft, pressed clay, accent-ink check | **missing** (the check lived only inside the chip) | `QCheck` / `.q-check` |
| Check row | whole row 44px+, divider | `RigaSpunta`: whole row, 56px, divider | — | **missing** | `QCheckRow` / `.q-checkrow` |
| Strike-through on tick | 2px line at 55%, left to right, text to secondary | `Barratura`, same | — | **missing** | `QStrike`, the `strike` option of the check row |
| Selected look of a choice | chip: accent fill + accent border | box, chip and tick all accent-soft + pressed + accent-ink | tick: same | chip only, written inside the chip | **one style**, `qChoice` / one CSS rule for `.q-chip` and `.q-check` |
| Off look of a choice | 1.5px border | box: 1.5px line-field; sheet chips: 1px line-strong added by the app | tick: no border | chip: no border, nearly invisible on surface-raised | `qChoice`: no border, strong `shadow-clay-lift` (0.5.4; before it was a 1.5px line-strong border) |
| Icon button | 44px | `TastoIcona` 44px, raised or flat | `SmallBtn` 36px, `ArrowButton` 40px; disabled = opacity 0.4, no clay | **missing** | `QIconButton` / `.q-iconbtn`, 44px, `flat`, disabled |
| Count badge | tab badge | `IconaConNumero` on the Lista tab | — | **missing** | `QBadge` / `.q-badge` |
| Group label | — | `Etichetta` | `SectionTitle` | type class only | `QLabel` (spacing stays with the screen) |
| Empty state | text lines | `Nota` lines | `Placeholder`: title-2 + muted, centred | **missing** (README rule only) | `QEmpty` / `.q-empty` |
| Skeleton | — | `Scheletro`: rows that breathe | — | web CSS only, undocumented | `QSkeleton` native, documented, in the gallery |
| Halo | — | — | exercise card | shipped, **no gallery section** | gallery section |
| Disabled | — | — | buttons: opacity 0.4, no clay | Button only | also Chip, Switch, Check, Icon button, Stepper |
| Touch target 44px | 44px everywhere | 44px | 36–40px buttons | Chip 40, small Button 40, Switch 34, no extension | extended to 44 on all three |
| Chip press | — | — | — | web squashes, native did not | native squashes too |
| Default labels | — | — | — | mixed English and Italian | Italian (`Elimina`, `Conferma`, `Annulla`, `Aggiungi`, `Chiudi`) |

## Behaviour at the limits

- **Stepper**: the value never goes past `min` or `max`. At a limit its button is disabled
  (opacity 0.4, no shadow, no haptic), not hidden, so the layout does not move; the gym app does
  this. With `collapse`, at `min` the − and the value are not shown (Pasti e spesa: a meal at 0 is
  not on the list). The first PWA kept − enabled at 0 and did nothing on tap: replaced by the
  disabled button, which says the same thing without a dead tap.
- **No maximum** exists in any source; `max` is optional and, when given, works like `min`.
- **No long-press repeat** in any source: not added.
- **Check row**: tapping toggles; with `strike`, on draws the line and mutes the text; `muted`
  can be set on its own (pantry items in Pasti e spesa are muted while *not* ticked).

## No reference in any source (not built)

These are named by the docs or tokens but no app or design shows what they look like or do.
They need a decision before they are built:

- **Hover**: no hover style anywhere (the apps are touch-only; `dur-quick` mentions hover).
- **Keyboard focus on native**: the web has the 3px `focus` ring; nothing shows how it should look
  on Android.
- **Modal and menu**: `radius-xl` and `surface-raised` mention them; no app has one.
- **Progress bar**: only the gym rest timer has one, built for that screen.
- **Divider as a component**: a 1px `line` border is enough today.
- **Error state** for anything but Field and LoadingButton: no source shows one.

## Known differences left as they are

- Native marks are drawn with Skia at a 2.25 stroke (24px grid) on purpose; full icons are 1.75 like Lucide (see Iconography in the README).
- The tab bar and segment pill blur up to 10px on native, 5px on the web.
- The native toast enters without the web's blur and scale.
- The loading button's Breathe cloud is 40px on native, 44px on the web.
- The delete button and the finish wave use hard-coded shadow and haze colors, not tokens.
- The web skeleton is a sweeping gradient (1.6s, not a token); the native one breathes row by row.
- The `heavy` haptic is defined but no component plays it.

## Added after the first review (December 2026, unreleased)

The critical review of 0.5.4 found no component for these cases, so the apps would have written their own. Quiete now ships them, with the same rules as the others (44px touch targets, haptics, reduced motion, accessibility roles):

| Element | Component | Notes |
|---|---|---|
| One choice among a few | `QRadioGroup` / `QRadio` | choice style, round; rows of at least 56px |
| Number on a line | `QSlider` | role `adjustable`, increment and decrement actions, selection haptic per step |
| One choice among many | `QSelect` | inset field and raised C2 Morbido selection in a `QSheet` |
| Question to answer | `QDialog` | every text a prop; `destructive`, `dismissible` |
| Progress | `QProgress` | known value or indeterminate |
| Separator | `QDivider` | horizontal or vertical, decoration only |
| Text with the type scale | `QText` | variant and tone |
| Layout with one gap | `QStack` | gap from the space scale |
