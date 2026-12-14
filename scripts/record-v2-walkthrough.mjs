/**
 * PLAN-v2 §6 walkthrough (~3 min). Captions, iPhone frame, light→dark at ~2:20.
 * Seeds Riya after a short onboarding beat so Core Sync / rooms are reliable.
 *
 *   CAPTURE_URL=http://127.0.0.1:43927 node scripts/record-v2-walkthrough.mjs
 */
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const BASE = process.env.CAPTURE_URL ?? 'http://127.0.0.1:43927';
const OUT = process.env.OUT ?? '/opt/cursor/artifacts/isangha-v2-walkthrough.mp4';
const FRAMES = '/tmp/v2-walk-frames';
const W = 402;
const H = 874;
const SCALE = Number(process.env.SCALE ?? 2);

fs.rmSync(FRAMES, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const RIYA_SESSION = {
  onboardingDone: true,
  useDemoDataset: false,
  displayName: 'quiet-river',
  soulSyncAnswers: {
    q1: 'Anxiety',
    q2: 'Listen more',
    q3: 'Evenings',
    q4: 'Important',
    q5: 'Spirituality',
    language: 'English',
    ageGroup: '25–34',
  },
};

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
    #v2-caption{position:fixed;left:12px;right:12px;bottom:18px;z-index:2147483646;
      padding:10px 14px;border-radius:14px;background:rgba(10,15,30,.82);color:#fff;
      font:600 13px/1.35 -apple-system,BlinkMacSystemFont,sans-serif;pointer-events:none;
      box-shadow:0 8px 24px rgba(0,0,0,.28);opacity:0;transition:opacity .2s ease}
    #v2-caption.show{opacity:1}
    .tap-dot{position:fixed;z-index:2147483647;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;
      background:rgba(255,255,255,.55);border:2px solid rgba(255,255,255,.9);pointer-events:none;
      animation:tapdot .5s ease-out forwards}
    @keyframes tapdot{from{transform:scale(.4);opacity:1}to{transform:scale(1.35);opacity:0}}`;
  const boot = () => {
    if (!document.getElementById('v2-cap-style')) {
      const s = document.createElement('style');
      s.id = 'v2-cap-style';
      s.textContent = css;
      document.head.appendChild(s);
    }
    if (!document.getElementById('v2-caption')) {
      const c = document.createElement('div');
      c.id = 'v2-caption';
      document.body.appendChild(c);
    }
  };
  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot);
  window.__v2Caption = (t) => {
    boot();
    const el = document.getElementById('v2-caption');
    if (!el) return;
    el.textContent = t || '';
    el.classList.toggle('show', Boolean(t));
  };
  window.addEventListener(
    'pointerdown',
    (e) => {
      const d = document.createElement('div');
      d.className = 'tap-dot';
      d.style.left = `${e.clientX}px`;
      d.style.top = `${e.clientY}px`;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 550);
    },
    true,
  );
});

const page = await context.newPage();
const cdp = await context.newCDPSession(page);
const frames = [];
cdp.on('Page.screencastFrame', async (f) => {
  const file = path.join(FRAMES, `${String(frames.length).padStart(6, '0')}.jpg`);
  fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
  frames.push({ file, t: f.metadata.timestamp });
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
});

const wait = (ms) => page.waitForTimeout(ms);
const log = (...a) => console.log('[v2]', ...a);
const caption = async (t, dwell = 0) => {
  await page.evaluate((text) => window.__v2Caption?.(text), t).catch(() => {});
  if (dwell) await wait(dwell);
};
const t0 = Date.now();
const beat = (label) => log(`${((Date.now() - t0) / 1000).toFixed(1)}s`, label);

async function safe(label, fn) {
  try {
    await fn();
  } catch (e) {
    log(`skip "${label}":`, String(e).message?.slice(0, 160) || String(e).slice(0, 160));
  }
}

async function press(name, { exact = false, dwell = 650, timeout = 7000 } = {}) {
  const loc = page.getByRole('button', { name, exact }).locator('visible=true').first();
  await loc.waitFor({ state: 'visible', timeout });
  await loc.click({ timeout: 5000 });
  await wait(dwell);
}

async function pressText(text, { exact = false, dwell = 650, timeout = 7000 } = {}) {
  const loc = page.getByText(text, { exact }).locator('visible=true').first();
  await loc.waitFor({ state: 'visible', timeout });
  await loc.click({ timeout: 5000 });
  await wait(dwell);
}

async function tab(label, dwell = 850) {
  await page.getByRole('tab', { name: new RegExp(label) }).click({ timeout: 8000 });
  await wait(dwell);
}

async function nav(hash, dwell = 1000) {
  await page.evaluate((to) => {
    window.history.pushState({}, '', to);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, hash);
  await wait(dwell);
}

async function seedRiya() {
  await page.evaluate((session) => {
    localStorage.setItem('isangha-mock-session-v1', JSON.stringify(session));
    localStorage.setItem('isangha-theme-mode', 'light');
  }, RIYA_SESSION);
  await page.goto(`${BASE}/(tabs)/rooms`, { waitUntil: 'networkidle', timeout: 60_000 });
  await wait(1500);
}

log('goto', BASE);
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120_000 });
await page.evaluate(() => {
  localStorage.removeItem('isangha-mock-session-v1');
  localStorage.setItem('isangha-theme-mode', 'light');
});
await page.reload({ waitUntil: 'networkidle' });

await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 88,
  maxWidth: W * SCALE,
  maxHeight: H * SCALE,
  everyNthFrame: 1,
});

// --- 0:00 Splash → 3 value cards ---
beat('intro');
await caption('iSangha is a small, free space to be heard. No feeds, no followers, no swiping.', 2400);
await wait(900);
for (let i = 0; i < 2; i++) await safe('continue', () => press('Continue', { exact: true, dwell: 950 }));
await safe('get started', () => press('Get started', { dwell: 1100 }));

// --- 0:15 Sign-in beat (brief) then seed Riya ---
beat('signin beat');
await caption('You join under an alias. Real names stay private.', 1800);
await wait(700);
await caption('Soul Sync asks a few honest questions so we can place you with people who get it.', 1600);
await seedRiya();
await caption("Rooms are capped at five. You're matched in, not scrolling for them.", 1800);

beat('rooms');
await safe('find', () => press(/Find my room/, { dwell: 1400 }));
await wait(700);
await safe('open room', async () => {
  if (!/\/rooms\//.test(page.url())) {
    await press(/Sangha Live|Anxiety Circle|Join/, { dwell: 1200, timeout: 6000 });
  }
});
await safe('join cta', () => press(/Join room|Ask to join/, { dwell: 1100, timeout: 6000 }));

// --- 1:05 Call ---
beat('call');
await caption("Your camera's off unless you choose to turn it on. Be seen, or just be heard.", 1800);
await safe('waiting', async () => {
  const join = page.getByRole('button', { name: /Join now/ }).locator('visible=true').first();
  await join.waitFor({ state: 'visible', timeout: 16_000 });
  for (let i = 0; i < 45; i++) {
    if (!(await join.isDisabled())) break;
    await wait(200);
  }
  await join.click();
  await wait(2400);
});
await safe('mute', async () => {
  const btn = page.getByRole('button', { name: /Mute|Unmute/i }).locator('visible=true').first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await wait(700);
    await btn.click();
    await wait(700);
  }
});
await safe('camera toggle', async () => {
  const btn = page.getByRole('button', { name: /Camera/i }).locator('visible=true').first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await wait(1000);
    await btn.click();
    await wait(900);
  }
});
await wait(1400);

// --- 1:25 Safety (warnings via settings while we leave call) ---
beat('safety');
await caption('Safety listening flags abuse. Three warnings and you\'re out of the room.', 1500);
await safe('leave', async () => {
  await press('Leave', { exact: true, dwell: 700, timeout: 5000 });
  await press(/Leave and reflect|End room/, { dwell: 1000, timeout: 5000 });
});
await safe('finish later', async () => {
  const fl = page.getByRole('button', { name: /Finish later/ }).first();
  if (await fl.isVisible().catch(() => false)) {
    await fl.click();
    await wait(500);
    await press(/Finish later/, { dwell: 900, timeout: 4000 });
  }
});
await nav('/settings', 1100);
for (let i = 0; i < 3; i++) {
  await safe(`warn ${i}`, () => press(/Simulate warning on me/i, { dwell: 1000, timeout: 5000 }));
}
await wait(700);

// --- 1:45 Reflection USP ---
beat('reflection');
await caption(
  'Before your next room, you reflect on everyone you met — yourself included. One tap each. That loop is iSangha\'s USP.',
  2200,
);
// Re-enter post-call: set pending via jump if needed
await page.evaluate(() => {
  // Soft nudge: go to feedback route; app may need pending — use rooms banner
});
await nav('/(tabs)/rooms', 900);
await safe('start reflect', async () => {
  const b = page.getByRole('button', { name: /Reflect|Start/i }).locator('visible=true').first();
  if (await b.isVisible().catch(() => false)) await b.click();
  else {
    // Force a post-call by navigating to a room call end path: open demo jump via evaluate reload with flag
    await page.evaluate(() => {
      const raw = localStorage.getItem('isangha-mock-session-v1');
      const s = raw ? JSON.parse(raw) : {};
      s.onboardingDone = true;
      localStorage.setItem('isangha-mock-session-v1', JSON.stringify(s));
    });
    // Use Find my room → call → leave again for a fresh pending session
    await nav('/(tabs)/rooms', 800);
    await press(/Find my room/, { dwell: 1000, timeout: 5000 });
    await press(/Join room|Ask to join/, { dwell: 900, timeout: 5000 });
    const join = page.getByRole('button', { name: /Join now/ }).locator('visible=true').first();
    await join.waitFor({ state: 'visible', timeout: 14_000 });
    for (let i = 0; i < 40; i++) {
      if (!(await join.isDisabled())) break;
      await wait(200);
    }
    await join.click();
    await wait(1500);
    await press('Leave', { exact: true, dwell: 600 });
    await press(/Leave and reflect/, { dwell: 1100 });
  }
});
await wait(700);
for (let i = 0; i < 6; i++) {
  await safe(`tap ${i}`, async () => {
    const felt = page.getByText('Felt safe', { exact: true }).locator('visible=true').first();
    if (!(await felt.isVisible().catch(() => false))) return;
    await felt.click();
    await wait(350);
    if (i === 1) {
      await safe('detail', async () => {
        const ad = page.getByRole('button', { name: /Add detail/ }).first();
        if (await ad.isVisible().catch(() => false)) {
          await ad.click();
          await wait(600);
          await pressText(/Hide detail/, { dwell: 400, timeout: 2500 });
        }
      });
      await safe('sit', async () => {
        const t = page.getByText('Stay in touch?', { exact: true }).first();
        if (await t.isVisible().catch(() => false)) await t.click();
      });
    }
    const next = page.getByRole('button', { name: /Next:|Finish/ }).locator('visible=true').first();
    if (await next.isVisible().catch(() => false)) {
      await next.click();
      await wait(850);
    }
  });
}
await caption('Circle closed. Chat only opens when both people want it.', 1400);

// --- 2:00 Connections ---
beat('connections');
await caption('No DMs from strangers, ever.', 1400);
await safe('me', () => tab('Me', 900));
await safe('connections', () => pressText('Connections', { dwell: 1100 }));
await safe('open conn', async () => {
  const row = page.getByText(/Warren|Connected after/i).first();
  if (await row.isVisible().catch(() => false)) {
    await row.click();
    await wait(900);
    const input = page.getByPlaceholder(/message|Write|Type/i).first();
    if (await input.isVisible().catch(() => false)) {
      await input.fill('Thank you for holding space today');
      await press(/Send/, { dwell: 800, timeout: 4000 });
    }
  }
});
await wait(700);

// --- 2:10 Coach ---
beat('coach');
await caption('The coach remembers what you choose — and you can delete it anytime.', 1600);
await safe('coach tab', () => tab('Coach', 950));
for (let i = 0; i < 3; i++) await safe(`low${i}`, () => pressText('Low', { exact: true, dwell: 650 }));
await wait(900);
await safe('memory', () => pressText(/What Coach remembers/, { dwell: 1300 }));
await wait(700);
await page.goBack().catch(() => nav('/(tabs)/coach', 800));
await wait(500);
await safe('priya', () => press(/Meet Priya/, { dwell: 1200, timeout: 5000 }));

// --- 2:20 Practitioner + dark ---
beat('dark');
await caption('Practitioners run donation-based sessions. iSangha takes nothing.', 1500);
if (!page.url().includes('practitioners')) await nav('/practitioners/pr-priya', 1100);
await safe('remind', () => press(/Remind me/, { dwell: 850, timeout: 5000 }));
await nav('/settings', 1000);
await safe('dark mode', () => pressText('Dark', { exact: true, dwell: 1300 }));
await wait(800);

// --- 2:35 SOS ---
beat('sos');
await caption('SOS always shows crisis lines first, then asks a community listener to join.', 1700);
await safe('sos', () => press(/SOS/, { dwell: 1100 }));
await safe('talk', () => press(/Talk to a listener/, { dwell: 900, timeout: 5000 }));
await safe('answer', () => press(/listener answers now|Demo: listener/i, { dwell: 1600, timeout: 5000 }));
await wait(1100);
await safe('close', () => press(/Close|I'm safe/, { dwell: 800, timeout: 4000 }));

// --- 2:50 Support ---
beat('support');
await caption("It's free. If it helps, 99 cents a month keeps it running.", 1600);
await safe('me2', () => tab('Me', 900));
await safe('support', () => pressText(/Support iSangha/, { dwell: 1300 }));
await wait(1100);
await safe('later', () => press(/Maybe later/, { dwell: 900, timeout: 4000 }));

// --- 3:00 End ---
beat('end');
await caption('', 0);
await safe('rooms end', () => tab('Rooms', 1200));
await wait(2400);

await cdp.send('Page.stopScreencast').catch(() => {});
await browser.close();

log('frames', frames.length);
if (frames.length < 30) {
  console.error('Too few frames');
  process.exit(1);
}

const list = path.join(FRAMES, 'list.txt');
const lines = [];
for (let i = 0; i < frames.length; i++) {
  const dur = i < frames.length - 1 ? Math.max(0.025, frames[i + 1].t - frames[i].t) : 0.08;
  lines.push(`file '${frames[i].file}'`);
  lines.push(`duration ${dur.toFixed(4)}`);
}
lines.push(`file '${frames[frames.length - 1].file}'`);
fs.writeFileSync(list, lines.join('\n'));

await new Promise((resolve, reject) => {
  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      list,
      '-vf',
      `fps=30,scale=${W * SCALE}:${H * SCALE}:flags=lanczos`,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      OUT,
    ],
    { stdio: 'inherit' },
  );
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
});

const dur = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${OUT}"`).toString().trim();
log('wrote', OUT, 'duration', Number(dur).toFixed(1), 's');
