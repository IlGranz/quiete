// Builds a standalone interactive preview page (CSS inlined) of every Quiete component.
const fs = require('fs');
const path = require('path');
// Usage: node scripts/build-preview.js [design-system dir] [output html]
const proj = process.argv[2] || path.join(__dirname, '..', 'design-system');
const outFile = process.argv[3] || path.join(__dirname, '..', 'index.html');
const css = fs.readFileSync(path.join(proj, 'assets/Code/quiete.css'), 'utf8');
const bundle = fs.readFileSync(path.join(proj, 'components/bundle.css'), 'utf8');
const js = fs.readFileSync(path.join(proj, 'components/bundle.js'), 'utf8');
if (/<\/script|<!--/i.test(js)) throw new Error('bundle.js must not contain a closing script tag or an HTML comment opener');
const comps = [
  ['Buttons', 'Button'], ['Loading button', 'LoadingButton'], ['Delete button', 'DeleteButton'],
  ['Cards', 'Card'], ['Bottom sheet', 'BottomSheet'], ['Text fields', 'Field'], ['Chips', 'Chip'],
  ['Switch', 'Switch'], ['Segment', 'Segment'], ['Tab bar', 'TabBar'], ['Toast', 'Toast'],
  ['Motion', 'Motion'], ['Blur stack', 'BlurStack'], ['Glass wave', 'GlassWave'],
];
const sections = comps.map(([title, c]) => {
  const html = fs.readFileSync(path.join(proj, 'components', c, 'preview.html'), 'utf8').split('\n').slice(1).join('\n');
  return `<section class="pv-sec"><h2 class="pv-h">${title}</h2><div class="pv-box">${html}</div></section>`;
}).join('\n');
// Move @import lines to the top: they are only valid at the start of a stylesheet.
const all = (css + '\n' + bundle);
const imports = [...new Set(all.match(/@import\s+url\([^)]*\)[^;]*;/g) || [])].join('\n');
const body = all.replace(/@import\s+url\([^)]*\)[^;]*;/g, '');
const page = `<!DOCTYPE html>
<html lang="en" data-theme="recipes">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quiete — interactive preview</title>
<style>
${imports}
${body}
/* Preview page chrome */
body { margin: 0; background: var(--bg); color: var(--ink); font-family: var(--font-sans); transition: background-color var(--dur-slow) var(--ease-soft); }
.pv-top { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 16px 24px; background: var(--bg); border-bottom: 1px solid var(--line); }
.pv-title { margin: 0; font: 800 24px/28px var(--font-sans); letter-spacing: -0.02em; }
.pv-themes { display: flex; gap: 8px; flex-wrap: wrap; }
.pv-main { max-width: 980px; margin: 0 auto; padding: 8px 24px 64px; }
.pv-sec { margin-top: 32px; }
.pv-h { margin: 0 0 8px; font: 700 12px/16px var(--font-sans); letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-muted); }
.pv-box { border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-clay-pressed); }
</style>
<script>
${js}
</script>
</head>
<body class="q-app">
<header class="pv-top">
  <p class="pv-title">Quiete</p>
  <div class="pv-themes" id="pv-themes">
    <button class="q-chip is-on" data-t="recipes" aria-pressed="true">Recipes</button>
    <button class="q-chip" data-t="gym-yellow" aria-pressed="false">Gym · Yellow</button>
    <button class="q-chip" data-t="gym-blue" aria-pressed="false">Gym · Blue</button>
  </div>
</header>
<main class="pv-main">
${sections}
</main>
<script>
  document.getElementById('pv-themes').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]');
    if (!b) return;
    document.documentElement.setAttribute('data-theme', b.getAttribute('data-t'));
    this.querySelectorAll('[data-t]').forEach(function (x) {
      var on = x === b;
      x.classList.toggle('is-on', on);
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });
</script>
</body>
</html>
`;
fs.writeFileSync(outFile, page);
console.log('ok', outFile, page.length);
