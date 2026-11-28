// Entry program for black-friday-deal-finder-01 (Node 22, standard library only).
//
// DealHound is this repository's app/ directory: plain static files the browser
// opens at app/index.html (one stylesheet, two scripts, a deals data file, no
// build step, no network request). This program hands it in: it copies app/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads (the screenshots, the first load's files and
// bytes, and the source), with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts untouched: the scorer requires dossier.json to be
// byte for byte what its own copy of that library writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Refuse to hand in an entry the gate would refuse on its face: no app, no
// index, no deals data, or the wrong number of screenshots.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: nothing to hand in');
}
if (!existsSync(join(here, 'app', 'deals.json'))) {
  throw new Error('app/deals.json is missing: the deals are the entry');
}
const deals = JSON.parse(readFileSync(join(here, 'app', 'deals.json'), 'utf8'));
if (!Array.isArray(deals.deals) || deals.deals.length === 0) {
  throw new Error('app/deals.json holds no deals');
}
for (const d of deals.deals) {
  for (const f of ['id', 'product', 'brand', 'store', 'category', 'sale', 'usual', 'link', 'source', 'note']) {
    if (d[f] === undefined || d[f] === null || d[f] === '') throw new Error(`deal ${d.id} is missing ${f}`);
  }
  if (!(d.sale < d.usual)) throw new Error(`deal ${d.id} has no discount (sale ${d.sale} vs usual ${d.usual})`);
  if (!/^https:\/\//.test(d.link)) throw new Error(`deal ${d.id} has no store link`);
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir)) throw new Error('screenshots/ is missing');
const shots = readdirSync(shotDir).filter((n) => !n.startsWith('.'));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ holds ${shots.length} files; the gate wants 3 or 4`);
}
for (const name of shots) {
  const size = statSync(join(shotDir, name)).size;
  if (size > 262144) throw new Error(`screenshots/${name} is ${size} bytes, over the 256 KiB cap`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

const totalSaving = deals.deals.reduce((s, d) => s + (d.usual - d.sale), 0);
console.log(
  `DealHound handed in: ${deals.deals.length} checked deals across ` +
  `${new Set(deals.deals.map((d) => d.store)).size} stores, ` +
  `$${totalSaving.toFixed(2)} total savings, ${shots.length} screenshots, ` +
  `dossier.json -> ${out}`,
);
