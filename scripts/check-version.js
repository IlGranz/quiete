// Fails (exit 1) when the newest CHANGELOG.md entry is not package.json's version, or when the
// README's install example names another tag.
// Usage: node scripts/check-version.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const version = JSON.parse(read('package.json')).version;
const problems = [];

const first = read('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+)(?: - (\d{4}-\d{2}-\d{2}))?\s*$/m);
if (!first) problems.push('CHANGELOG.md has no "## X.Y.Z - YYYY-MM-DD" entry');
else if (first[1] !== version) problems.push(`CHANGELOG.md newest entry is ${first[1]} but package.json says ${version}`);

const tag = read('README.md').match(/npm i github:IlGranz\/quiete#v(\d+\.\d+\.\d+)/);
if (!tag) problems.push('README.md has no install example "npm i github:IlGranz/quiete#vX.Y.Z"');
else if (tag[1] !== version) problems.push(`README.md installs v${tag[1]} but package.json says ${version}`);

if (problems.length) {
  console.error(problems.map((p) => '- ' + p).join('\n'));
  process.exit(1);
}
console.log(`version ${version}: package.json, CHANGELOG.md and README.md agree`);
