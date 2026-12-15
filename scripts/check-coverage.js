// Fails (exit 1) and lists every gap when a component in design-system/components.json is not
// complete: README, preview, gallery section, web class, States section, disabled rules, native
// export; or when the native entry point or bundle.css has a component that no entry lists.
// The native public API is what quiete_native.tsx re-exports; the code is in assets/Code/native/.
// Usage: node scripts/check-coverage.js
const fs = require('fs');
const path = require('path');
const ds = path.join(__dirname, '..', 'design-system');
const read = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const manifest = JSON.parse(read(path.join(ds, 'components.json')));
const css = read(path.join(ds, 'components/bundle.css'));
const codeDir = path.join(ds, 'assets/Code');
const entry = read(path.join(codeDir, 'quiete_native.tsx'));
const nativeDir = path.join(codeDir, 'native');
const nativeFiles = fs.readdirSync(nativeDir).filter((f) => /\.tsx?$/.test(f)).sort();
// all the native sources in one string, each file's declarations kept whole, to read component props
const native = nativeFiles.map((f) => read(path.join(nativeDir, f))).join('\n');
const build = read(path.join(__dirname, 'build-preview.js'));
const gallery = fs.existsSync(path.join(__dirname, '..', 'index.html')) ? read(path.join(__dirname, '..', 'index.html')) : '';
const gaps = [];
const gap = (who, msg, nativeOnly) => gaps.push({ who, msg, nativeOnly: !!nativeOnly });
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// the CSS without comments, to read rules
const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
const hasRule = (cls) => new RegExp('\\.' + esc(cls) + '(?![\\w-])').test(rules);
const hasDisabledRule = (cls) => new RegExp('\\.' + esc(cls) + '(?![\\w-])[^{,]*(:disabled|\\[aria-disabled)').test(rules)
  || new RegExp('\\.' + esc(cls) + '[\\w-]*(?![\\w-])[^{,]*(:disabled|\\[aria-disabled)').test(rules);

// native exports: the Q components re-exported (as values) by the entry point, "export { QXxx, … } from './native/…'"
const nativeExports = [...entry.matchAll(/^export \{([^}]*)\} from '\.\/native\/[\w]+';/gm)]
  .flatMap((m) => m[1].split(',').map((x) => x.trim()))
  .filter((n) => /^Q[A-Z]\w*$/.test(n));
// every one of them must be declared in native/
for (const n of nativeExports) if (!new RegExp('^export (?:function|const) ' + n + '\\b', 'm').test(native)) gap('native', `quiete_native.tsx re-exports ${n} but no file in native/ declares it`);

for (const c of manifest.components) {
  const dir = path.join(ds, 'components', c.folder);
  const readmeFile = path.join(dir, 'README.md');
  const readme = fs.existsSync(readmeFile) ? read(readmeFile) : null;
  if (!readme) gap(c.name, 'README.md is missing');
  if (!fs.existsSync(path.join(dir, 'preview.html'))) gap(c.name, 'preview.html is missing');
  if (!gallery.includes('<h2 class="pv-h">' + c.title + '</h2>')) gap(c.name, `the gallery (index.html) has no section titled "${c.title}" (add it to comps in build-preview.js and rebuild)`);
  if (!new RegExp("\\['" + esc(c.title) + "', '" + esc(c.folder) + "'\\]").test(build)) gap(c.name, `build-preview.js comps has no ['${c.title}', '${c.folder}']`);
  for (const cls of [c.webClass, ...(c.alsoClasses || [])]) if (!hasRule(cls)) gap(c.name, `bundle.css has no rule for .${cls}`);
  if (readme) {
    const m = readme.match(/\*\*States\*\*\n([\s\S]*?)(?=\n\*\*|$)/);
    if (!m) gap(c.name, 'README has no "States" section');
    else for (const s of c.states) if (!new RegExp('^- ' + s + ':', 'mi').test(m[1])) gap(c.name, `README States does not name "${s}"`);
    if (c.native.length && !/\*\*React Native\*\*/.test(readme)) gap(c.name, 'README has no "React Native" line');
  }
  if (c.states.includes('disabled') && !hasDisabledRule(c.webClass)) gap(c.name, `bundle.css has no :disabled / [aria-disabled] rule for .${c.webClass}`);
  for (const n of c.native) {
    if (!nativeExports.includes(n)) { gap(c.name, `quiete_native.tsx does not re-export ${n}`, true); continue; }
    if (c.states.includes('disabled')) {
      // the props of the component: from its declaration to the end of its parameter list / first 40 lines
      const at = native.search(new RegExp('^export (?:function|const) ' + n + '\\b', 'm'));
      const head = native.slice(at, at + 2500).split('\n').slice(0, 40).join('\n');
      if (!/disabled/.test(head)) gap(c.name, `${n} props do not mention "disabled"`, true);
    }
  }
}

// completeness the other way round
const listedNative = new Set([...manifest.nativeInternal, ...manifest.components.flatMap((c) => c.native)]);
for (const n of nativeExports) if (!listedNative.has(n)) gap('native', `quiete_native.tsx exports ${n} but no entry in components.json lists it`);
const listedCss = new Set([...manifest.cssInternal, ...manifest.components.flatMap((c) => [c.webClass, ...(c.alsoClasses || [])])]);
const blocks = new Set([...rules.matchAll(/\.(q-[a-z0-9]+(?:-[a-z0-9]+)*)(?![\w-]|__)/g)].map((m) => m[1]).filter((n) => !/--/.test(n)));
for (const b of blocks) if (!listedCss.has(b)) gap('css', `bundle.css defines .${b} but no entry in components.json lists it`);

if (gaps.length) {
  console.error(`check-coverage: ${gaps.length} gap(s)`);
  for (const g of gaps) console.error(`  [${g.who}] ${g.msg}${g.nativeOnly ? '  (native)' : ''}`);
  process.exit(1);
}
console.log(`check-coverage: ok (${manifest.components.length} components)`);
