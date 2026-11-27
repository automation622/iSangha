/**
 * Full mock-app tour at iPhone 17–class viewport (402×874), Playwright video.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const BASE = process.env.CAPTURE_URL ?? 'http://127.0.0.1:43921';
const OUT_DIR = '/opt/cursor/artifacts';
const VIDEO_DIR = path.join(OUT_DIR, 'iphone17-tour-raw');

fs.mkdirSync(VIDEO_DIR, { recursive: true });

const iPhone17 = {
  ...devices['iPhone 15 Pro'],
  viewport: { width: 402, height: 874 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

async function tap(page, name) {
  const btn = page.getByRole('button', { name, exact: false }).first();
  await btn.waitFor({ state: 'visible', timeout: 15_000 });
  await btn.click();
  await page.waitForTimeout(450);
}

async function visit(page, route, dwell = 1100) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 60_000 });
  await page.waitForTimeout(dwell);
}

async function tapTab(page, label) {
  await page.getByRole('tab', { name: label }).click({ timeout: 12_000 });
  await page.waitForTimeout(700);
}

async function tapText(page, text) {
  await page.getByText(text, { exact: false }).first().click();
  await page.waitForTimeout(400);
}

async function resetJourney(page) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120_000 });
  await page.evaluate(() => {
    localStorage.removeItem('isangha-mock-session-v1');
    localStorage.setItem('isangha-theme-mode', 'light');
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
}

const soulSyncPicks = ['Anxiety', 'Listen more', 'Evenings', 'Important', 'Spirituality'];

async function pickSoulSyncChip(page, step) {
  const label = soulSyncPicks[step] ?? 'Calm';
  await page.getByText(label, { exact: true }).click({ timeout: 8000 });
  await page.waitForTimeout(350);
}

async function soulSyncComplete(page) {
  for (let step = 0; step < 5; step++) {
    await pickSoulSyncChip(page, step);
    const next = page.getByRole('button', { name: step < 4 ? 'Next' : 'Save & continue' });
    await next.waitFor({ state: 'visible', timeout: 10_000 });
    await expectEnabled(next);
    await next.click();
    await page.waitForTimeout(700);
  }
}

async function expectEnabled(locator) {
  await locator.waitFor({ state: 'attached' });
  for (let i = 0; i < 20; i++) {
    if (!(await locator.isDisabled())) return;
    await locator.page().waitForTimeout(200);
  }
}

const browser = await chromium.launch();
const context = await browser.newContext({
  ...iPhone17,
  recordVideo: { dir: VIDEO_DIR, size: { width: 402, height: 874 } },
});
const page = await context.newPage();

try {
  await resetJourney(page);
  await page.waitForTimeout(1400);
  if (page.url().includes('splash')) await page.waitForURL(/intro/, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(800);

  for (let i = 0; i < 3; i++) {
    await tap(page, /Continue|Get started/);
  }

  await page.waitForURL(/login/, { timeout: 10_000 });
  await tap(page, 'Continue');
  await page.waitForURL(/soul-sync|home|rooms/, { timeout: 15_000 });

  if (page.url().includes('soul-sync')) {
    await soulSyncComplete(page);
  }

  await visit(page, '/home', 1200);
  await page.mouse.wheel(0, 380);
  await page.waitForTimeout(700);

  await tapTab(page, 'Rooms');
  await page.mouse.wheel(0, 260);
  await visit(page, '/rooms/create', 900);
  await visit(page, '/rooms/my', 800);
  await visit(page, '/rooms/r1', 900);
  await visit(page, '/rooms', 800);

  await tapTab(page, 'Feeds');
  await visit(page, '/feeds/create', 800);
  await visit(page, '/feeds/f1', 900);

  await visit(page, '/account', 900);
  await visit(page, '/account/karma', 1000);
  await visit(page, '/karma/pending', 800);
  await visit(page, '/account/ledger', 900);
  await visit(page, '/account/profile', 800);
  await visit(page, '/help', 900);
  await visit(page, '/settings', 600);
  await tap(page, 'Load sample sangha data');
  await page.waitForTimeout(1200);

  await visit(page, '/practices', 900);
  await visit(page, '/practices/meditation-7-day', 800);
  await visit(page, '/practices/meditation-7-day/session', 1500);
  await visit(page, '/courses', 800);
  await visit(page, '/soul-sync', 900);

  await visit(page, '/rooms/waiting', 1000);
  await visit(page, '/rooms/call', 2500);
  await visit(page, '/karma/feedback', 2200);
  await visit(page, '/account/achievements', 900);
  await visit(page, '/account/verify-identity', 800);

  await visit(page, '/home', 1200);
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(1500);
} finally {
  await page.close();
  await context.close();
  await browser.close();
}

const rawVideos = fs.readdirSync(VIDEO_DIR).filter((f) => f.endsWith('.webm'));
if (!rawVideos.length) {
  console.error('No video recorded');
  process.exit(1);
}
const rawPath = path.join(VIDEO_DIR, rawVideos[0]);
const mp4Out = path.join(OUT_DIR, 'iphone17-full-app-tour.mp4');

await new Promise((resolve, reject) => {
  const ff = spawn(
    'ffmpeg',
    ['-y', '-i', rawPath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'fast', '-crf', '23', mp4Out],
    { stdio: 'inherit' },
  );
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
});

console.log('Wrote', mp4Out);