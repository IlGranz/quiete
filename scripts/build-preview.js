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
  ['Cards', 'Card'], ['Bottom sheet', 'BottomSheet'], ['Text fields', 'Field'], ['Chips', 'Chip'], ['Check', 'Check'], ['Icon button', 'IconButton'], ['Stepper', 'Stepper'], ['Badge', 'Badge'], ['Section label', 'Label'],
  ['Switch', 'Switch'], ['Segment', 'Segment'], ['Tab bar', 'TabBar'], ['Top bar', 'TopBar'], ['Theme switch', 'ThemeSwitch'],
  ['Toast', 'Toast'], ['Breathe loader', 'Breathe'], ['Motion', 'Motion'], ['Blur stack', 'BlurStack'],
  ['Finish wave', 'FinishWave'], ['Halo', 'Halo'], ['Empty state', 'Empty'], ['Skeleton', 'Skeleton'],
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
body { margin: 0; background: var(--bg); color: var(--ink); font-family: var(--font-sans); }
.pv-top { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 16px 24px; background: var(--bg); border-bottom: 1px solid var(--line); }
.pv-title { margin: 0; font: 800 24px/28px var(--font-sans); letter-spacing: -0.02em; }
.pv-themes { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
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
    <button class="q-chip" data-t="health" aria-pressed="false">Health</button>
    <button class="q-themeswitch" type="button" id="pv-switch" aria-label="Switch between Recipes and Gym" data-q-themes="recipes gym-yellow">
      <svg class="q-themeswitch__recipes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
      <svg class="q-themeswitch__gym" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/></svg>
    </button>
  </div>
</header>
<main class="pv-main">
${sections}
</main>
<script>
  // Theme chips use the circular reveal of Quiete.theme(); the round switch cycles Recipes / Gym.
  (function () {
    var bar = document.getElementById('pv-themes');
    function mark(t) {
      bar.querySelectorAll('[data-t]').forEach(function (x) {
        var on = x.getAttribute('data-t') === t;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (b) Quiete.theme(b.getAttribute('data-t'), b);
    });
    document.documentElement.addEventListener('q-theme', function (e) { mark(e.detail.theme); });
  })();
</script>
</body>
</html>
`;
fs.writeFileSync(outFile, page);
console.log('ok', outFile, page.length);
