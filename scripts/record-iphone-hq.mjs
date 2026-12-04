/**
 * High-quality iPhone 17 (402x874 @3x) tour of the mock app.
 * Frames come from the Chrome DevTools screencast at device resolution (1206x2622),
 * then ffmpeg encodes a constant-frame-rate H.264 file.
 *
 *   node scripts/record-iphone-hq.mjs [--dry]   (--dry: 1x scale, fast sanity run)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const BASE = process.env.CAPTURE_URL ?? 'http://127.0.0.1:43921';
const DRY = process.argv.includes('--dry');
const SCALE = DRY ? 1 : 3;
const OUT = process.env.OUT ?? '/opt/cursor/artifacts/iphone17-calm-glass-tour.mp4';
const FRAMES = '/tmp/hq-frames';
const W = 402;
const H = 874;

fs.rmSync(FRAMES, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  ...devices['iPhone 15 Pro'],
  viewport: { width: W, height: H },
  deviceScaleFactor: SCALE,
  isMobile: true,
  hasTouch: true,
  colorScheme: 'light',
});

await context.addInitScript(() => {
  const css = `
    .tap-dot{position:fixed;z-index:2147483647;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;
      background:rgba(255,255,255,.55);border:2px solid rgba(255,255,255,.9);box-shadow:0 0 18px rgba(80,120,255,.55);
      pointer-events:none;animation:tapdot .55s ease-out forwards}
    @keyframes tapdot{from{transform:scale(.4);opacity:1}to{transform:scale(1.35);opacity:0}}`;
  const add = () => {
    const s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  };
  if (document.head) add();
  else document.addEventListener('DOMContentLoaded', add);
  const dot = (x, y) => {
    const d = document.createElement('div');
    d.className = 'tap-dot';
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 600);
  };
  window.addEventListener('pointerdown', (e) => dot(e.clientX, e.clientY), true);
});

const page = await context.newPage();
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('[console]', m.type(), m.text().slice(0, 200).replace(/\n/g, ' ')); });
page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 200)));
const cdp = await context.newCDPSession(page);

const frames = [];
cdp.on('Page.screencastFrame', async (f) => {
  const idx = frames.length;
  const file = path.join(FRAMES, `${String(idx).padStart(6, '0')}.jpg`);
  fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
  frames.push({ file, t: f.metadata.timestamp });
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
});

const wait = (ms) => page.waitForTimeout(ms);
const log = (...a) => console.log('[tour]', ...a);

async function safe(label, fn) {
  try {
    await fn();
  } catch (e) {
    log(`skip "${label}":`, String(e).slice(0, 300));
    await page.screenshot({ path: `/tmp/fail-${label.replace(/\W+/g, '_')}.png` }).catch(() => {});
  }
}

async function nav(p, dwell = 1200) {
  await page.evaluate((to) => {
    window.history.pushState({}, '', to);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, p);
  await wait(dwell);
}

async function back(dwell = 900) {
  await page.evaluate(() => window.history.back());
  await wait(dwell);
}

async function press(name, { exact = false, dwell = 800, timeout = 8000 } = {}) {
  const loc = page.getByRole('button', { name, exact }).locator('visible=true').first();
  await loc.waitFor({ state: 'visible', timeout });
  await loc.click({ timeout: 6000 });
  await wait(dwell);
}

async function pressText(text, { exact = false, dwell = 800, timeout = 8000 } = {}) {
  const loc = page.getByText(text, { exact }).locator('visible=true').first();
  await loc.waitFor({ state: 'visible', timeout });
  await loc.click({ timeout: 6000 });
  await wait(dwell);
}

async function tab(label, dwell = 1000) {
  await page.getByRole('tab', { name: new RegExp(label) }).click({ timeout: 8000 });
  await wait(dwell);
}

async function scroll(dy, steps = 6, gap = 90) {
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, dy / steps);
    await wait(gap);
  }
}

async function type(placeholder, text) {
  const loc = page.getByPlaceholder(placeholder);
  await loc.click({ timeout: 6000 });
  await loc.pressSequentially(text, { delay: 55 });
  await wait(250);
}

async function expectEnabled(locator) {
  for (let i = 0; i < 25; i++) {
    if (!(await locator.isDisabled())) return;
    await wait(200);
  }
}

await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120_000 });
await page.evaluate(() => {
  localStorage.removeItem('isangha-mock-session-v1');
  localStorage.setItem('isangha-theme-mode', 'light');
});
await page.reload({ waitUntil: 'networkidle' });

await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 94,
  maxWidth: W * SCALE,
  maxHeight: H * SCALE,
  everyNthFrame: 1,
});

// --- Splash and intro ---------------------------------------------------
await wait(2800);
for (let i = 0; i < 2; i++) {
  await wait(1100);
  await safe('intro continue', () => press('Continue', { exact: true, dwell: 700 }));
}
await wait(1100);
await safe('get started', () => press('Get started', { dwell: 900 }));

// --- Sign up and verify --------------------------------------------------
await safe('signup', async () => {
  await type('First and last name', 'Robert Fox');
  await type('you@example.com', 'robert@example.com');
  await page.keyboard.press('Tab');
  await pressText("I'll be kind", { dwell: 600 });
  await press('Continue', { exact: true, dwell: 1000 });
});
await safe('verify', async () => {
  const code = page.getByRole('textbox', { name: 'Verification code' });
  await code.click();
  await code.pressSequentially('123456', { delay: 160 });
  await wait(600);
  await press('Verify', { dwell: 1500 });
});

// --- Soul Sync -----------------------------------------------------------
await safe('soul sync intro', () => press('Begin', { dwell: 900 }));
const picks = ['Anxiety', 'Listen more', 'Evenings', 'Important', 'Spirituality'];
for (let i = 0; i < picks.length; i++) {
  await safe(`soul sync q${i + 1}`, async () => {
    await pressText(picks[i], { exact: true, dwell: 700 });
    await press(i < 4 ? /^Next$/ : /Save|Finish|Continue/, { dwell: 900 });
  });
}
await wait(1400);
await safe('soul sync done', () => press(/Go to Home|Continue|Done|Home|Explore|Start/, { dwell: 1600 }));

// --- Home ----------------------------------------------------------------
if (!page.url().includes('home')) await nav('/home', 1400);
await wait(1800);
await safe('load sample data', async () => {
  await nav('/settings', 1200);
  await pressText('Load sample data', { exact: true, dwell: 1600 });
});
await nav('/home', 1400);
await wait(900);
await scroll(420, 8);
await wait(900);
await scroll(-420, 8);
await wait(500);
await safe('sos', async () => {
  await press(/SOS/, { dwell: 1600 });
  await safe('close sos', () => press('Close', { exact: true, dwell: 900, timeout: 4000 }));
});

// --- Rooms: 5-person call + required reflection --------------------------
await tab('Rooms', 1300);
await safe('room filter', () => pressText('Anxiety', { exact: true, dwell: 900 }));
await safe('room filter all', () => pressText('All', { exact: true, dwell: 600 }));
await scroll(420, 6);
await scroll(-420, 6);
await safe('open room', async () => {
  await press(/Sangha Live: Anxiety Circle\. Live now/, { dwell: 1600 });
  await scroll(280, 5);
  await scroll(-280, 5);
  await press(/Join room/, { dwell: 1200 });
});
await safe('waiting join', async () => {
  const join = page.getByRole('button', { name: /Join now/ }).locator('visible=true').first();
  await join.waitFor({ state: 'visible', timeout: 12_000 });
  for (let i = 0; i < 40; i++) {
    if (!(await join.isDisabled())) break;
    await wait(200);
  }
  await join.click({ timeout: 8000 });
  await wait(2000);
});
await safe('call dwell', async () => {
  await wait(2800);
  await scroll(320, 5);
  await wait(1200);
  await scroll(-320, 5);
  await wait(1600);
});
await safe('leave and reflect', async () => {
  await press('Leave', { exact: true, dwell: 900 });
  await press('Leave and reflect', { exact: true, dwell: 1400 });
});
await safe('reflect all', async () => {
  for (let step = 0; step < 5; step++) {
    await page.evaluate(() => {
      const scroller = document.querySelector('[data-testid="screen-scroll"]') || document.scrollingElement;
      if (scroller) scroller.scrollTop = 0;
    });
    await wait(300);
    const groups = page.getByRole('radiogroup');
    const count = await groups.count();
    for (let g = 0; g < count; g++) {
      const radio = groups.nth(g).getByRole('radio', { name: '5 of 5' });
      await radio.scrollIntoViewIfNeeded();
      await radio.click();
      await wait(140);
    }
    await wait(400);
    if (step < 4) {
      const next = page.getByRole('button', { name: /^Next:/ }).first();
      await next.waitFor({ state: 'visible', timeout: 10_000 });
      await expectEnabled(next);
      await next.click();
      await wait(1100);
    } else {
      const finish = page.getByRole('button', { name: 'Finish', exact: true }).first();
      await finish.waitFor({ state: 'visible', timeout: 10_000 });
      await expectEnabled(finish);
      await finish.click();
      await wait(1800);
    }
  }
  await wait(1600);
});
await safe('karma insights after call', async () => {
  await nav('/account/karma', 1800);
  await scroll(420, 6);
  await wait(900);
  await back(900);
});
await safe('rooms create', async () => {
  await nav('/rooms/create', 1400);
  await scroll(500, 8);
  await scroll(-500, 8);
});

// --- Feeds ---------------------------------------------------------------
await nav('/home', 900);
await tab('Feeds', 1300);
await scroll(520, 8);
await safe('like post', async () => {
  await page.getByRole('button', { name: /^Like/ }).first().click();
  await wait(800);
});
await scroll(-520, 8);
await safe('open post', async () => {
  await pressText('iSangha helped me cope with anxiety', { dwell: 1500 });
  await scroll(300, 6);
});
await back(1000);
await safe('composer', async () => {
  await pressText('Share a reflection', { dwell: 1500 });
  await back(800);
});

// --- Account and progress -----------------------------------------------
await tab('Account', 1300);
await safe('karma ledger', async () => {
  await pressText('Karma ledger', { dwell: 1400 });
  await back(900);
});
await safe('achievements', async () => {
  await pressText('Achievements', { dwell: 1500 });
  await back(900);
});
await safe('profile', async () => {
  await nav('/account/profile', 1300);
  await back(800);
});

// --- Practices and courses ----------------------------------------------
await safe('practices', async () => {
  await nav('/practices', 1500);
  await scroll(420, 6);
  await scroll(-420, 6);
  await pressText('7-Day Meditation', { exact: true, dwell: 1600 });
  await scroll(360, 6);
  await scroll(-360, 6);
  await safe('begin practice', async () => {
    const begin = page.getByRole('button', { name: /^(Begin|Start|Continue|Play)/ }).first();
    if (await begin.count()) {
      await begin.click({ timeout: 6000 });
      await wait(2200);
    } else {
      await nav('/practices/session?programId=p1&dayId=p1d4', 1600);
      await press('Begin', { exact: true, dwell: 2200 });
    }
    await wait(2000);
    await safe('end session', async () => {
      await page.getByRole('button', { name: 'End session', exact: true }).click({ timeout: 6000 });
      await wait(700);
      await press('Mark day complete', { exact: true, dwell: 1800, timeout: 6000 });
      await press('Done', { exact: true, dwell: 1200, timeout: 6000 });
    });
  });
});
await safe('courses', async () => {
  await nav('/courses', 1500);
  await scroll(420, 6);
  await scroll(-420, 6);
  await pressText('Mindful Communication', { dwell: 1600 });
  await scroll(360, 6);
  await safe('mark lesson', async () => {
    const mark = page.getByRole('button', { name: /Mark complete|Start lesson|Continue/ }).first();
    if (await mark.count()) {
      await mark.click();
      await wait(1200);
    }
  });
  await back(900);
});

// --- Settings and help ---------------------------------------------------
await safe('settings', async () => {
  await nav('/settings', 1500);
  await scroll(420, 6);
  await scroll(-420, 6);
});
await safe('help', async () => {
  await nav('/help', 1400);
  await pressText('What is Soul Sync', { dwell: 1200 });
});

// --- Dark mode pass ------------------------------------------------------
await page.evaluate(() => localStorage.setItem('isangha-theme-mode', 'dark'));
await nav('/home', 600);
await page.reload({ waitUntil: 'networkidle' });
await wait(1600);
await scroll(420, 8);
await scroll(-420, 8);
await safe('dark rooms', async () => {
  await tab('Rooms', 1400);
  await scroll(420, 6);
  await scroll(-420, 6);
});
await safe('dark feeds', async () => {
  await tab('Feeds', 1400);
  await scroll(420, 6);
  await scroll(-420, 6);
});
await safe('dark account', async () => {
  await tab('Account', 1400);
  await scroll(380, 6);
});
await safe('dark practice', async () => {
  await nav('/practices', 1600);
  await scroll(380, 6);
});
await tab('Home', 1800).catch(() => nav('/home', 1800));
await wait(1200);

await cdp.send('Page.stopScreencast');
await wait(300);
await context.close();
await browser.close();

if (frames.length < 5) {
  console.error('Too few frames captured', frames.length);
  process.exit(1);
}

const lines = ['ffconcat version 1.0'];
for (let i = 0; i < frames.length; i++) {
  const dur = i < frames.length - 1 ? Math.max(0.001, frames[i + 1].t - frames[i].t) : 1.2;
  lines.push(`file '${frames[i].file}'`, `duration ${dur.toFixed(4)}`);
}
lines.push(`file '${frames.at(-1).file}'`);
const list = path.join(FRAMES, 'list.txt');
fs.writeFileSync(list, lines.join('\n'));
const total = frames.at(-1).t - frames[0].t;
log(`frames=${frames.length} duration≈${total.toFixed(1)}s`);

await new Promise((resolve, reject) => {
  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', list,
      '-vf', `fps=30,scale=${W * SCALE}:${H * SCALE}:flags=lanczos,format=yuv420p`,
      '-c:v', 'libx264',
      '-preset', DRY ? 'veryfast' : 'slow',
      '-crf', DRY ? '24' : '15',
      '-movflags', '+faststart',
      OUT,
    ],
    { stdio: 'inherit' },
  );
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
});
log('wrote', OUT);
