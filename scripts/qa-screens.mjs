#!/usr/bin/env node
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.argv.includes('--base')
  ? process.argv[process.argv.indexOf('--base') + 1]
  : 'http://127.0.0.1:43921';
const out = process.argv.includes('--out')
  ? process.argv[process.argv.indexOf('--out') + 1]
  : path.join(process.cwd(), 'qa-screens');
const only = process.argv.includes('--only')
  ? process.argv[process.argv.indexOf('--only') + 1].split(',')
  : null;

const ROUTES = [
  '/',
  '/+not-found',
  '/dev/ui-gallery',
  '/(tabs)/home',
  '/(tabs)/rooms',
  '/(tabs)/feeds',
  '/(tabs)/account',
];

const THEMES = ['light', 'dark'];
const VIEWPORTS = {
  phone: { width: 402, height: 874 },
  desktop: { width: 1280, height: 800 },
};

const failures = [];

async function run() {
  await mkdir(out, { recursive: true });
  const browser = await chromium.launch();
  const routes = only?.length ? only.map((r) => (r.startsWith('/') ? r : `/${r}`)) : ROUTES;

  for (const theme of THEMES) {
    for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({
        viewport,
        colorScheme: theme,
        reducedMotion: 'reduce',
      });
      await context.addInitScript((t) => {
        localStorage.setItem('isangha-theme-mode', t);
        const session =
          window.location.pathname.startsWith('/onboarding') ||
          window.location.pathname === '/'
            ? { onboardingDone: false, soulSyncAnswers: {}, useDemoDataset: false }
            : {
                onboardingDone: true,
                soulSyncAnswers: { q1: 'Anxiety', q2: 'Listen more', q3: 'Evenings' },
                useDemoDataset: true,
              };
        localStorage.setItem('isangha-mock-session-v1', JSON.stringify(session));
      }, theme);

      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', (e) => pageErrors.push(String(e)));

      for (const route of routes) {
        const url = `${base}${route.replace('+not-found', 'does-not-exist')}`;
        try {
          await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
          await page.waitForTimeout(800);
          const slug = route.replace(/\//g, '_').replace(/^_/, '') || 'root';
          const dir = path.join(out, `${theme}-${vpName}`);
          await mkdir(dir, { recursive: true });
          await page.screenshot({ path: path.join(dir, `${slug}.png`) });
          const text = await page.locator('body').innerText();
          if (text.includes('Unmatched Route')) {
            failures.push({ route, theme, viewport: vpName, check: 'crash', detail: 'Unmatched Route' });
          }
          if (pageErrors.length) {
            failures.push({ route, theme, viewport: vpName, check: 'crash', detail: pageErrors.join('; ') });
          }
          if (/\b(mock(ed)?|stub|livekit|lorem|todo)\b|\(demo\)|session-r\d/i.test(text)) {
            if (!['/settings', '/dev/ui-gallery'].some((p) => route.includes(p))) {
              failures.push({ route, theme, viewport: vpName, check: 'devcopy', detail: 'forbidden copy' });
            }
          }
        } catch (e) {
          failures.push({ route, theme, viewport: vpName, check: 'crash', detail: String(e) });
        }
      }
      await context.close();
    }
  }

  await browser.close();
  await writeFile(path.join(out, 'qa-report.json'), JSON.stringify({ failures }, null, 2));
  console.log(JSON.stringify({ failuresCount: failures.length, failures }, null, 2));
  process.exit(failures.length ? 1 : 0);
}

run();