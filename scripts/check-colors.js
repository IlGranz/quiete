// Checks the color tokens in tokens.json against two brand rules:
//  1. Calm colors: every color has OKLCH chroma <= 0.15 and, unless it is a near-neutral,
//     at most 85% of the highest chroma sRGB can show at the same lightness and hue.
//  2. Contrast: text colors reach 4.5:1 and control borders / focus 3:1 on every surface.
// Usage: node scripts/check-colors.js   (exits with 1 if a color breaks a rule)

const path = require('path');
const tokens = require(path.join(__dirname, '..', 'design-system', 'tokens.json'));

const MAX_CHROMA = 0.15;
const MAX_RELATIVE = 0.85;

const hexToRgb = (h) => {
  h = h.replace('#', '');
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

function oklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

function oklchToLinearRgb(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

// Highest chroma that stays inside sRGB at this lightness and hue.
function maxChroma(L, H) {
  let lo = 0;
  let hi = 0.5;
  for (let i = 0; i < 40; i++) {
    const c = (lo + hi) / 2;
    if (oklchToLinearRgb(L, c, H).every((v) => v >= -1e-6 && v <= 1 + 1e-6)) lo = c;
    else hi = c;
  }
  return lo;
}

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const themes = tokens.color.themes.map((t) => t.id);
const byName = Object.fromEntries(tokens.color.tokens.map((t) => [t.name, t.value]));
const valueIn = (name, theme) => (typeof byName[name] === 'string' ? byName[name] : byName[name][theme]);
const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{3,6}$/i.test(v);

const problems = [];

// 1. Calm colors
for (const tok of tokens.color.tokens) {
  const values = typeof tok.value === 'string' ? { all: tok.value } : tok.value;
  for (const [theme, v] of Object.entries(values)) {
    if (!isHex(v)) continue;
    const { L, C, H } = oklch(v);
    // Near-neutrals (chroma under 0.03) are calm by definition: close to white or black
    // the sRGB maximum is tiny, so a share of it means nothing.
    const rel = C < 0.03 ? 0 : C / maxChroma(L, H);
    if (Math.round(C * 1000) / 1000 > MAX_CHROMA || Math.round(rel * 100) / 100 > MAX_RELATIVE) {
      problems.push(`too saturated  ${tok.name} (${theme}) ${v}: chroma ${C.toFixed(3)}, ${Math.round(rel * 100)}% of the sRGB maximum`);
    }
  }
}

// 2. Contrast
const surfaces = ['bg', 'surface', 'surface-raised', 'surface-sunken', 'tint-warm', 'tint-cool'];
const pairs = [
  ...['ink', 'ink-muted', 'accent-ink', 'success', 'warning', 'danger'].flatMap((fg) => surfaces.map((bg) => [fg, bg, 4.5])),
  ['on-accent', 'accent', 4.5],
  ...['line-strong', 'focus'].flatMap((fg) => surfaces.slice(0, 4).map((bg) => [fg, bg, 3])),
];
for (const theme of themes) {
  for (const [fg, bg, min] of pairs) {
    const ratio = contrast(valueIn(fg, theme), valueIn(bg, theme));
    if (ratio < min) problems.push(`low contrast   ${fg} on ${bg} (${theme}): ${ratio.toFixed(2)}:1, needs ${min}:1`);
  }
}

// 3. Real combinations inside the components (the pairs the code uses, beyond text on surface)
const combos = [
  // text on the fill of each button variant
  ['on-accent', 'accent', 4.5, 'primary button label'],
  ['accent-ink', 'surface', 4.5, 'ghost / soft tinted text on a card'],
  ['accent-ink', 'accent-soft', 4.5, 'soft stepper, tab bar selected, soft segment'],
  ['ink-muted', 'accent-soft', 4.5, 'inactive item on accent-soft'],
  ['on-accent', 'accent-ink', 4.5, 'badge count'],
  ['danger', 'surface', 4.5, 'danger button label'],
  // delete button: bg-colored label on the ink or danger pill
  ['bg', 'ink', 4.5, 'delete button, armed'],
  ['bg', 'danger', 4.5, 'delete button, resting'],
  // chips, check, switch
  ['ink', 'accent-soft', 4.5, 'chip on'],
  ['ink-muted', 'surface-sunken', 4.5, 'segment inactive label'],
  ['success', 'surface-raised', 3, 'toast icon'],
  ['line-strong', 'surface-raised', 3, 'sheet handle and switch outline'],
];
for (const theme of themes) {
  for (const [fg, bg, min, what] of combos) {
    const bgHex = valueIn(bg, theme) ?? null;
    if (!bgHex || !isHex(bgHex) || !isHex(valueIn(fg, theme))) continue;
    const ratio = contrast(valueIn(fg, theme), bgHex);
    if (ratio < min) problems.push(`low contrast   ${what}: ${fg} on ${bg} (${theme}): ${ratio.toFixed(2)}:1, needs ${min}:1`);
  }
}
// The finish wave: fixed light text on a fixed dark haze over the page. Worst case is the haze
// (50%) over the lightest page background; the real haze also has a dark blur under it.
const HAZE = '#120F0D', ON_HAZE = '#F6F2EA', HAZE_ALPHA = 0.6; // same as qOverlay.hazeAlpha in native/theme.tsx
const mix = (a, b, t) => '#' + hexToRgb(a).map((v, i) => Math.round((v * (1 - t) + hexToRgb(b)[i] * t) * 255).toString(16).padStart(2, '0')).join('');
for (const theme of themes) {
  const bgHex = valueIn('bg', theme);
  if (!isHex(bgHex)) continue;
  const ratio = contrast(ON_HAZE, mix(bgHex, HAZE, HAZE_ALPHA));
  if (ratio < 4.5) problems.push(`low contrast   finish wave text on haze over bg (${theme}): ${ratio.toFixed(2)}:1, needs 4.5:1 (dark blur under it not counted)`);
}

if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log(`All colors are calm (chroma <= ${MAX_CHROMA}, <= ${MAX_RELATIVE * 100}% of sRGB) and pass contrast in ${themes.length} themes.`);
