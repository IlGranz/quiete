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
  ['Radio', 'Radio'], ['Slider', 'Slider'], ['Select', 'Select'], ['Divider', 'Divider'], ['Progress', 'Progress'], ['Text', 'Text'], ['Stack', 'Stack'], ['Dialog', 'Dialog'], ['Number', 'Number'],
];
// What each component is for and when to use it (shown above its live preview).
const info = {
  Button: ['The main way to ask for something: save, start, send.', 'One primary per screen, at the bottom within thumb reach. Use soft or ghost for the other actions.'],
  LoadingButton: ['A button that shows its own progress, success and error.', 'Any action that takes time (sync, save, send), so you never need a separate spinner or dialog.'],
  DeleteButton: ['A destructive action that asks for confirmation in place.', 'Deleting one item: the first tap arms it, the second confirms. No dialog needed.'],
  IconButton: ['A 44px round button with a single icon.', 'Add, remove, close in a row or a card. If the action needs a word, use a Button.'],
  Field: ['The text input, with the label that rises on focus.', 'Any typed value: names, notes, links. It is the only flat element on purpose, so it is clear where you type.'],
  Chip: ['A pill for filters and multiple choices.', 'Filtering a list or picking several options. For a single choice among a few views, use the Segment.'],
  Check: ['A small box to tick things off, with a full row version.', 'Shopping list items, done sets, tasks.'],
  Stepper: ['Changes a number by steps with minus and plus.', 'Servings, sets, quantities. Clamped between a min and a max.'],
  Switch: ['Turns a setting on or off immediately.', 'Settings that apply at once, with no Save button.'],
  Segment: ['Switches between two to four views of the same content.', 'Day / Week, Recipes / Plan. Not for navigating between screens: that is the Tab bar.'],
  TabBar: ['The bottom navigation between the app’s main screens.', 'Three to five top-level destinations, always visible on the main screens.'],
  TopBar: ['Floating title, back button and one action over the page.', 'At the top of every screen: title only on tab screens, with a back button on inner ones.'],
  ThemeSwitch: ['Changes the whole app theme with a circular reveal.', 'Only where more than one theme is shown (like this page). An app normally keeps one theme.'],
  Card: ['The clay cushion that holds a piece of content.', 'Group related content; tint it warm, cool or accent to tell types apart. Make it tappable to open details.'],
  Label: ['A short uppercase heading over a group of rows.', 'Naming sections of a list: Oggi, Dispensa.'],
  Badge: ['A count on an icon.', 'Items on the list, unread notices. Hidden at 0, shows 99+ above 99.'],
  Empty: ['What a list or screen shows when it has nothing yet.', 'First use and empty results: say what is missing, kindly, and offer the next step.'],
  Skeleton: ['A placeholder that holds the space of content still loading.', 'Lists and cards while data arrives, so the screen does not jump. Prefer it to a spinner.'],
  BottomSheet: ['A short task that rises from the bottom edge.', 'Quick forms and pickers that should not leave the screen. Drag down or tap outside to close.'],
  Toast: ['Confirms an action and offers Undo, then leaves on its own.', 'After something was done or removed. Not for errors that need a decision.'],
  Breathe: ['The Quiete loader: a calm breathing cloud of particles.', 'Whenever something loads: screens, sections, inside the loading button.'],
  Motion: ['The signature moves, live: Breath, Expand, Milestone, Page.', 'A reference for how things enter, open and finish. Use the shared durations and curves.'],
  BlurStack: ['Shows the last few additions and makes each one feel physical.', 'Logging repeated things like sets or products added to a list.'],
  FinishWave: ['The one loud moment: a wave that closes something big.', 'End of a workout, a finished week, a completed plan. Once per flow.'],
  Radio: ['One choice among a few options, all in view.', 'A plan, a unit, a time slot. Two to six options; more belong in the Select.'],
  Slider: ['Picks a number along a line.', 'Rest time, intensity, portion size: where the feel matters more than the exact figure. Show the value next to it.'],
  Select: ['Chooses one value from a long list.', 'A country, an exercise, a category: seven options or more. The list opens in a sheet.'],
  Divider: ['A 1px hairline between two groups.', 'Between groups on the same surface. Rows of a check or radio list already draw theirs.'],
  Progress: ['Shows how far something has come, or that it is running.', 'An import, a multi-step form, a plan’s week. Indeterminate only when the length is unknown.'],
  Text: ['A step of the type scale in a theme ink.', 'All the text of a screen, so no font size or color is written by hand.'],
  Stack: ['Children in a column or row with one gap from the space scale.', 'Spacing between siblings, instead of margins on each of them.'],
  Dialog: ['A question that must be answered before going on.', 'One irreversible decision with a clear consequence. For a quick task use the Sheet.'],
  Number: ['A number whose changed digits roll or fade, the rest stay still.', 'Counters and times that change often: items left, a record, the last update. Not for text that should simply be replaced.'],
  Halo: ['A quiet glow around a card whose task is complete.', 'Every set of an exercise checked, every item done. Not a celebration: that is the Finish wave.'],
};
// Categories in the page menu: [id, name, one line, [folders]].
const cats = [
  ['actions', 'Actions', 'Buttons you press to do something.', ['Button', 'LoadingButton', 'DeleteButton', 'IconButton']],
  ['input', 'Input and choices', 'Typing, ticking and choosing values.', ['Field', 'Select', 'Chip', 'Check', 'Radio', 'Stepper', 'Slider', 'Switch', 'Segment']],
  ['navigation', 'Navigation', 'Moving around the app and changing theme.', ['TabBar', 'TopBar', 'ThemeSwitch']],
  ['content', 'Content', 'Holding and labelling what the app shows.', ['Card', 'Text', 'Stack', 'Divider', 'Label', 'Badge', 'Number', 'Progress', 'Empty', 'Skeleton']],
  ['feedback', 'Overlays and feedback', 'Short tasks and confirmations on top of a screen.', ['BottomSheet', 'Dialog', 'Toast']],
  ['motion', 'Motion and loading', 'Loaders and the moments that celebrate.', ['Breathe', 'Motion', 'BlurStack', 'FinishWave', 'Halo']],
];
const titleOf = Object.fromEntries(comps.map(([t, c]) => [c, t]));
for (const [, c] of comps) if (!cats.some((k) => k[3].includes(c)) || !info[c]) throw new Error('Missing category or info for ' + c);
const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const card = (c) => {
  const html = fs.readFileSync(path.join(proj, 'components', c, 'preview.html'), 'utf8').split('\n').slice(1).join('\n').replace(/min-height:100%;?/g, '')
    .replace(/src="\.\.\/\.\.\/(assets\/Mascots\/[^"]+\.png)"/g, (_, file) =>
      `src="data:image/png;base64,${fs.readFileSync(path.join(proj, file)).toString('base64')}"`);
  // A preview that sets its own max-width keeps it (full width up to that, centered); the others shrink to their content and are centered.
  const html2 = html.replace(/^(\s*<\w+)([^>]*)>/, (m, a, b) => {
    const fixed = /max-width/.test(b) || ['Motion', 'BottomSheet', 'BlurStack', 'FinishWave', 'Dialog'].includes(c);
    return /class="/.test(b) ? `${a}${b.replace('class="', `class="${fixed ? 'pv-fixed' : 'pv-fit'} `)}>` : `${a} class="${fixed ? 'pv-fixed' : 'pv-fit'}"${b}>`;
  });
  return `<section class="pv-sec" id="c-${c}"><h2 class="pv-h">${titleOf[c]}</h2>
<dl class="pv-info"><div><dt>What it is for</dt><dd>${esc(info[c][0])}</dd></div><div><dt>When to use it</dt><dd>${esc(info[c][1])}</dd></div></dl>
<div class="pv-box">${html2}</div></section>`;
};
const sectionsHtml = cats.map(([id, name, line, list]) =>
  `<section class="pv-cat" id="${id}"><header class="pv-cathead"><h1>${name}</h1><p>${line}</p></header>${list.map(card).join('\n')}</section>`).join('\n');
const menu = cats.map(([id, name, , list]) =>
  `<a class="pv-tab" href="#${id}" data-cat="${id}"><span>${name}</span><small>${list.length}</small></a>`).join('\n');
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
<meta name="description" content="Quiete, the design system of Recipes, Gym and Health: every component, live, in every theme.">
<meta property="og:image" content="design-system/assets/Banner/quiete-banner.png">
<style>
${imports}
${body}
/* Preview page chrome */
body { margin: 0; background: var(--bg); color: var(--ink); font-family: var(--font-sans); }
.pv-top { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 12px 24px; background: var(--bg); border-bottom: 1px solid var(--line); }
.pv-title { margin: 0; font: 800 24px/28px var(--font-sans); letter-spacing: -0.02em; }
.pv-themes { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.pv-hero { max-width: 1160px; margin: 0 auto; padding: 24px 24px 0; }
.pv-hero picture, .pv-hero img { display: block; width: 100%; height: auto; }
.pv-hero { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 32px; align-items: center; }
.pv-hero p { margin: 0; }
.pv-hero img { aspect-ratio: 2172 / 724; border-radius: var(--radius-xl); box-shadow: var(--shadow-clay); background: #f4ede3; }
.pv-hero p { color: var(--ink-muted); font: 500 15px/22px var(--font-sans); }
.pv-layout { max-width: 1160px; margin: 0 auto; padding: 24px 24px 64px; display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 32px; align-items: start; }
.pv-menu { position: sticky; top: 92px; display: flex; flex-direction: column; gap: 6px; }
.pv-tab { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; min-height: 44px; box-sizing: border-box; border-radius: var(--radius-full); color: var(--ink); text-decoration: none; font: 600 14px/20px var(--font-sans); background: var(--surface); box-shadow: var(--shadow-clay-sm); }
.pv-tab small { color: var(--ink-muted); font: 600 12px/16px var(--font-sans); font-variant-numeric: tabular-nums; }
.pv-tab.is-on { background: var(--accent-soft); color: var(--accent-ink); box-shadow: var(--shadow-clay-pressed); }
.pv-tab.is-on small { color: inherit; }
.pv-tab:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.pv-main { min-width: 0; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
.pv-cat { padding-top: 24px; margin-top: 24px; scroll-margin-top: 80px; }
.pv-cat:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
.pv-cathead h1 { margin: 0; font: 800 28px/34px var(--font-sans); letter-spacing: -0.02em; }
.pv-cathead p { margin: 4px 0 0; color: var(--ink-muted); font: 500 15px/22px var(--font-sans); }
.pv-sec { margin-top: 40px; scroll-margin-top: 90px; }
.pv-cathead + .pv-sec { margin-top: 24px; }
.pv-h { margin: 0 0 8px; font: 700 12px/16px var(--font-sans); letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-muted); }
.pv-info { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px; margin: 0 0 12px; }
.pv-info div { margin: 0; }
.pv-info dt { font: 700 12px/16px var(--font-sans); color: var(--accent-ink); }
.pv-info dd { margin: 2px 0 0; font: 500 14px/20px var(--font-sans); color: var(--ink); }
.pv-box { border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-clay-pressed); display: flex; justify-content: center; }
.pv-box > * { background: transparent; box-sizing: border-box; max-width: 100%; min-width: 0; margin-inline: auto !important; flex: 0 1 auto; }
.pv-box > .pv-fit { width: fit-content !important; }
.pv-box > .pv-fixed { width: 100% !important; }
.pv-box > style, .pv-box > script { display: none; }
@media (max-width: 800px) {
  .pv-top { position: static; padding: 12px 16px; }
  .pv-hero { padding: 16px 16px 0; grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .pv-hero img { border-radius: var(--radius-lg); }
  .pv-layout { grid-template-columns: minmax(0, 1fr); gap: 20px; padding: 16px 16px 48px; }
  .pv-menu { position: static; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .pv-tab { padding: 10px 14px; }
  .pv-info { grid-template-columns: minmax(0, 1fr); }
  .pv-sec, .pv-cat { scroll-margin-top: 16px; }
}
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
<div class="pv-hero">
  <picture>
    <source srcset="design-system/assets/Banner/quiete-banner.webp" type="image/webp">
    <img src="design-system/assets/Banner/quiete-banner.png" width="2172" height="724" alt="The four Quiete mascots in clay: the Recipes basket with a carrot and a tomato, the blue Quiete pebble, the Gym stack of weights and the green Health heart, all smiling.">
  </picture>
  <p>One typeface, one spacing and radius scale, one set of moves and a clay material. Each app keeps its own fixed color theme: pick one above and every component below follows. Choose a category to see what each component is for and when to use it.</p>
</div>
<div class="pv-layout">
  <nav class="pv-menu" id="pv-menu" aria-label="Component categories">
${menu}
  </nav>
  <main class="pv-main" id="pv-main">
${sectionsHtml}
</main>
</div>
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
  // Category menu: a click scrolls to the category; the one in view is highlighted.
  (function () {
    var tabs = [].slice.call(document.querySelectorAll('.pv-tab'));
    var cats = tabs.map(function (t) { return document.getElementById(t.getAttribute('data-cat')); });
    function spy() {
      var line = window.innerHeight * 0.3, cur = 0;
      cats.forEach(function (c, i) { if (c.getBoundingClientRect().top <= line) cur = i; });
      tabs.forEach(function (t, i) {
        t.classList.toggle('is-on', i === cur);
        if (i === cur) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
      });
    }
    var tick = false;
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; spy(); }); } }, { passive: true });
    window.addEventListener('resize', spy);
    spy();
  })();
</script>
</body>
</html>
`;
fs.writeFileSync(outFile, page);
console.log('ok', outFile, page.length);
