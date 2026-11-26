import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.CAPTURE_URL ?? 'http://127.0.0.1:43921';
const OUT = process.env.CAPTURE_OUT ?? '/opt/cursor/artifacts';
const routes = [
  { name: 'home', path: '/' },
  { name: 'rooms', path: '/rooms' },
  { name: 'feeds', path: '/feeds' },
  { name: 'account', path: '/account' },
];

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});

for (const theme of ['light', 'dark']) {
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120_000 });
  await page.evaluate((t) => localStorage.setItem('isangha-theme-mode', t), theme);
  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => {
    if ('caches' in window) void caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k))));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  for (const route of routes) {
    await page.goto(`${BASE}${route.path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    await page.screenshot({
      path: path.join(OUT, `${route.name}-${theme}-v3.png`),
      fullPage: false,
    });
  }
  await page.close();
}

await browser.close();
console.log('Wrote screenshots to', OUT);