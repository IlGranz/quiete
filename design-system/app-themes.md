# App themes

Each app has **one fixed theme**. Token names are the same in every app: only the values change. That way a component written once works everywhere.

## Current themes

| Theme | App | Character | Background | Accent |
| --- | --- | --- | --- | --- |
| `recipes` | Recipes, shopping list | Natural, light, warm: oat, sage, terracotta | `#f5f1e8` | `#4f6b45` sage |
| `gym-yellow` | Gym | Dark and focused, yellow energy | `#0c0c0d` | `#f0cf4c` sun |
| `gym-blue` | Gym (variant) | Dark and fresh, clear light blue | `#0a0c0e` | `#78c2f5` sky |
| `health` | Health to Sheets | Dark and cool: deep sea green-black, teal | `#0d1514` | `#6cc3b8` teal |

## Creating a theme for a new app

1. **Pick the background**: light (oat, paper, stone) or dark (warm or cool black). An app is either light or dark, never both.
2. **Pick a single accent.** One color, the one you will remember the app by. In light themes make it dark and slightly muted (like sage); in dark themes light and bright (like the yellow and the light blue), but never neon: no color may go past OKLCH chroma 0.15 or 85% of the most saturated version sRGB allows at its lightness and hue. If a color is too loud, lower its chroma and keep its lightness and hue (oklch.com shows all three).
3. **Derive the surfaces from the background**, in small lightness steps:
   - light: `surface` slightly lighter than `bg`, `surface-raised` white, `surface-sunken` slightly darker than `bg`;
   - dark: `surface` and `surface-raised` progressively lighter than `bg`, `surface-sunken` just darker.
4. **Tint the neutrals toward the background**: warm greys in a warm theme, cool greys in a cool one (compare `ink-muted` in `recipes` and in `gym-blue`).
5. **Pick two pastel tints** (`tint-warm`, `tint-cool`) close to the background in lightness, for clay cards.
6. **Work out `on-accent`**: near-black text if the accent is light, near-white if it is dark.
7. **Derive the clay shadows**: in light themes tint them with a dark version of the background (brownish for oat); in dark themes use black, with a barely visible inner light. `shadow-clay-accent` takes the accent color.
8. **Check the contrast** (e.g. webaim.org/resources/contrastchecker):
   - `ink`, `ink-muted`, `accent-ink`, `success`, `warning`, `danger` at least **4.5:1** on `bg`, `surface`, `surface-raised`, `surface-sunken` and the tints;
   - `on-accent` on `accent` at least 4.5:1;
   - `line-strong` and `focus` at least **3:1** on every surface.
9. **Add the theme** to `tokens.json` (another entry in `themes` and a value for every color and shadow token), then regenerate the files in **Code** and run `node scripts/check-colors.js`: it checks the calm rule (step 2) and the contrast (step 8) in every theme.

## What never changes between apps

Type, type scale, spacing, radii, the clay material, durations and curves. If you feel like changing one of these for a single app, that is a sign it should change for all of them, or for none.
