// Fails the build when a bundle grows past its budget.
// Run after `vite build`: node scripts/check-bundle.mjs [dist]
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'dist';
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entry = /<script type="module"[^>]*src="\/assets\/([^"]+)"/.exec(html)?.[1];
if (!entry) throw new Error('No entry script found in index.html');

// gzip kB budgets, about 5% above today's sizes so real growth is noticed.
const BUDGETS = { entry: 195, chunk: 130, css: 10 };

const kb = (bytes) => bytes / 1000;
const failures = [];
const rows = [];
for (const file of readdirSync(join(dist, 'assets'))) {
  if (!/\.(js|css)$/.test(file)) continue;
  const gzip = kb(gzipSync(readFileSync(join(dist, 'assets', file)), { level: 9 }).length);
  const kind = file === entry ? 'entry' : file.endsWith('.css') ? 'css' : 'chunk';
  const budget = BUDGETS[kind];
  rows.push({ file, kind, gzip, budget });
  if (gzip > budget) failures.push(`${file} is ${gzip.toFixed(2)} kB gzip, budget ${budget} kB`);
}

rows.sort((a, b) => b.gzip - a.gzip);
for (const { file, kind, gzip, budget } of rows.slice(0, 8)) {
  console.log(`${kind.padEnd(5)} ${gzip.toFixed(2).padStart(7)} / ${budget} kB  ${file}`);
}
const total = rows.reduce((sum, row) => sum + row.gzip, 0);
console.log(`${rows.length} files, ${total.toFixed(1)} kB gzip in total`);
if (failures.length > 0) {
  console.error(`\nOver budget:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
