// Playtest + screenshots for DealHound (Node 22, run from the repo root):
//   node shots.mjs
// Serves app/ on :8123, opens each route in shots.json in headless Chromium,
// waits for window.__shotReady (deals rendered), and saves the screenshot.
// Also exercises the search box, a category chip and the sort control, and
// checks the phone viewport for horizontal overflow. Screenshots land in
// screenshots/ as JPEGs (quality 80, kept under the 256 KiB cap).

import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/node_modules/playwright-core');

const here = fileURLToPath(new URL('.', import.meta.url));
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const PORT = 8123;

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'pipe' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/index.html`);
      if (res.ok) return;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('server did not start');
}

const errors = [];
try {
  await waitForServer();
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--ignore-certificate-errors'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => errors.push(`reqfail: ${r.url()} ${r.failure()?.errorText}`));

  for (const shot of shots) {
    if (shot.viewport) await page.setViewportSize(shot.viewport);
    await page.goto(`http://127.0.0.1:${PORT}/${shot.path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
    await sleep(400);
    await page.screenshot({ path: join(here, 'screenshots', shot.file), type: 'jpeg', quality: 80 });
    const info = await page.evaluate(() => ({
      title: document.title,
      cards: document.querySelectorAll('.card').length,
      count: document.getElementById('count')?.textContent ?? '',
    }));
    console.log(`SHOT ${shot.file} ${shot.path} ->`, JSON.stringify(info));
  }

  // Interaction checks on the desktop home view.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`http://127.0.0.1:${PORT}/#/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  const before = await page.evaluate(() => document.querySelectorAll('.card').length);
  await page.fill('#q', 'airpods');
  await sleep(300);
  const afterSearch = await page.evaluate(() => document.querySelectorAll('.card').length);
  await page.fill('#q', '');
  await page.evaluate(() => {
    const chip = [...document.querySelectorAll('.chip')].find((b) => b.textContent === 'TVs');
    chip.click();
  });
  await sleep(300);
  const afterCat = await page.evaluate(() => document.querySelectorAll('.card').length);
  if (afterCat !== 6) errors.push(`TVs chip shows ${afterCat} cards, expected 6`);
  if (afterSearch !== 2) errors.push(`search "airpods" shows ${afterSearch} cards, expected 2`);
  await page.selectOption('#sort', 'saving');
  await sleep(200);
  const firstSaving = await page.evaluate(() => document.querySelector('.card .save')?.textContent);
  console.log(`INTERACT cards ${before} -> search "airpods" ${afterSearch} -> TVs chip ${afterCat}; sort by saving first card: ${firstSaving}`);

  // Phone viewport: layout must not overflow horizontally.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`http://127.0.0.1:${PORT}/#/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log('PHONE horizontal overflow px:', overflow);
  if (overflow > 0) errors.push(`phone horizontal overflow ${overflow}px`);

  await browser.close();
} finally {
  server.kill();
}

if (errors.length) {
  console.log('ERRORS:');
  errors.forEach((e) => console.log(' -', e));
  process.exitCode = 1;
} else {
  console.log('NO console/page/request errors.');
}
