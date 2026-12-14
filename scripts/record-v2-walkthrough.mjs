/**
 * PLAN-v2 §6 walkthrough (~3 min). Captions as VO stand-in, iPhone frame, light→dark ~2:20.
 *
 *   CAPTURE_URL=http://127.0.0.1:43929 OUT=/opt/cursor/artifacts/isangha-v2-walkthrough.mp4 \
 *     node scripts/record-v2-walkthrough.mjs
 */
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const BASE = process.env.CAPTURE_URL ?? 'http://127.0.0.1:43929';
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
    /* Expo/Metro injects an empty #error-toast that steals taps at the bottom */
    #error-toast{pointer-events:none !important;display:none !important}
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
    const toast = document.getElementById('error-toast');
    if (toast) {
      toast.style.pointerEvents = 'none';
      toast.style.display = 'none';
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
  const purgeToast = () => document.getElementById('error-toast')?.remove();
  purgeToast();
  setInterval(purgeToast, 250);
  new MutationObserver(purgeToast).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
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
    log(`skip "${label}":`, String(e.message || e).slice(0, 180));
  }
}

async function clearTapBlockers() {
  await page.evaluate(() => {
    document.getElementById('error-toast')?.remove();
  }).catch(() => {});
}

async function tapLoc(loc, dwell = 500) {
  await clearTapBlockers();
  await loc.waitFor({ state: 'visible', timeout: 8000 });
  await loc.tap({ force: true, timeout: 6000 });
  await wait(dwell);
}

async function press(name, { exact = false, dwell = 500, timeout = 8000 } = {}) {
  const loc = page.getByRole('button', { name, exact }).locator('visible=true').first();
  await loc.waitFor({ state: 'visible', timeout });
  await tapLoc(loc, dwell);
}

async function pressText(text, { exact = false, dwell = 500, timeout = 8000 } = {}) {
  const loc = page.getByText(text, { exact }).locator('visible=true').first();
  await loc.waitFor({ state: 'visible', timeout });
  await tapLoc(loc, dwell);
}

async function tab(label, dwell = 700) {
  await tapLoc(page.getByRole('tab', { name: new RegExp(label) }).first(), dwell);
}

async function gotoPath(to, dwell = 900) {
  await page.goto(`${BASE}${to}`, { waitUntil: 'networkidle', timeout: 60_000 });
  await wait(dwell);
}

async function seedRiyaAndReload() {
  await page.evaluate((session) => {
    localStorage.setItem('isangha-mock-session-v1', JSON.stringify(session));
    localStorage.setItem('isangha-theme-mode', 'light');
  }, RIYA_SESSION);
  // Full reload so AppProvider hydrates Core Sync from session
  await page.reload({ waitUntil: 'networkidle', timeout: 60_000 });
  await wait(1500);
  if (!/\/rooms/.test(page.url())) await gotoPath('/(tabs)/rooms', 1200);
  await clearTapBlockers();
  // Demo menu applies quiet-river + coach seed in memory (displayName isn't only in storage)
  await safe('load riya demo', async () => {
    await openDemoMenu();
    await pressText('Load Riya demo', { exact: true, dwell: 1100, timeout: 6000 });
  });
  await clearTapBlockers();
}

async function openDemoMenu() {
  await clearTapBlockers();
  const logo = page.getByRole('button', { name: /long press for demo menu/i }).first();
  await logo.waitFor({ state: 'visible', timeout: 8000 });
  const box = await logo.boundingBox();
  if (!box) throw new Error('no logo box');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  // RN Pressable long-press needs a held pointer
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await wait(800);
  await page.mouse.up();
  await wait(700);
  await page.getByText('Demo menu', { exact: true }).waitFor({ state: 'visible', timeout: 6000 });
}

async function joinCallFromRooms() {
  await press('Find my room', { exact: true, dwell: 900 });
  // Live match goes straight to waiting room
  const join = page.getByRole('button', { name: /Join now/ }).locator('visible=true').first();
  await join.waitFor({ state: 'visible', timeout: 16_000 });
  for (let i = 0; i < 50; i++) {
    if (!(await join.isDisabled())) break;
    await wait(200);
  }
  await clearTapBlockers();
  await tapLoc(join, 1800);
}

log('goto', BASE);
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120_000 });
await page.evaluate(() => {
  localStorage.removeItem('isangha-mock-session-v1');
  localStorage.setItem('isangha-theme-mode', 'light');
});
await page.reload({ waitUntil: 'networkidle' });
await wait(800);

await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 88,
  maxWidth: W * SCALE,
  maxHeight: H * SCALE,
  everyNthFrame: 1,
});

// --- 0:00 Splash → value cards ---
beat('intro');
await caption('iSangha is a small, free space to be heard. No feeds, no followers, no swiping.', 2800);
for (let i = 0; i < 2; i++) await safe('continue', () => press('Continue', { exact: true, dwell: 900 }));
await safe('get started', () => press(/Get started/, { dwell: 1000 }));

// --- 0:15 Sign-in beat ---
beat('signin');
await caption('You join under an alias. Real names stay private.', 2200);
await wait(600);
await caption('Soul Sync asks a few honest questions so we can place you with people who get it.', 2200);

// Seed Riya (skip slow OTP / Core Sync for reliability; captions covered the beat)
await seedRiyaAndReload();

// --- 0:50 Rooms ---
beat('rooms');
await caption("Rooms are capped at five. You're matched in, not scrolling for them.", 2400);
await wait(800);

// --- 1:05 Call ---
beat('call');
await caption("Your camera's off unless you choose to turn it on. Be seen, or just be heard.", 2000);
await joinCallFromRooms();
await wait(1600);
await safe('mute', async () => {
  await press('Mute', { exact: true, dwell: 700, timeout: 5000 });
  await press('Unmute', { exact: true, dwell: 700, timeout: 5000 });
});
await safe('camera', async () => {
  await press('Camera', { exact: true, dwell: 1000, timeout: 5000 });
  await press('Camera', { exact: true, dwell: 900, timeout: 5000 });
});
await wait(1800);

// --- 1:25 Safety: leave call, then fire peer warnings from settings, jump back to reflection ---
beat('safety');
await caption('Safety listening flags abuse. Three warnings and you\'re out of the room.', 1200);
await safe('leave to rooms', async () => {
  await press('Leave', { exact: true, dwell: 550, timeout: 5000 });
  await press(/Leave and reflect|End room/, { dwell: 900, timeout: 6000 });
  // Dismiss into rooms without leaving a Finish-later sheet open
  if (/feedback|karma/.test(page.url())) {
    await press('Finish later', { exact: true, dwell: 450, timeout: 4000 });
    // Confirm sheet: Keep going cancels; use the solid Finish later confirm
    const confirm = page.getByRole('button', { name: 'Finish later', exact: true }).last();
    if (await confirm.isVisible().catch(() => false)) await tapLoc(confirm, 800);
  }
});
await safe('peer warnings', async () => {
  await gotoPath('/settings', 800);
  for (let i = 0; i < 3; i++) {
    await pressText('Simulate warning on peer (Sam)', { exact: true, dwell: 750, timeout: 5000 });
  }
});
await safe('jump reflection', async () => {
  await gotoPath('/(tabs)/rooms', 700);
  await openDemoMenu();
  await pressText('Jump to post-call reflection', { exact: true, dwell: 1100, timeout: 6000 });
});
if (!/feedback|karma/.test(page.url())) await gotoPath('/karma/feedback', 900);
// Ensure no leftover confirm sheet
await safe('dismiss sheet', async () => {
  const keep = page.getByRole('button', { name: 'Keep going', exact: true }).first();
  if (await keep.isVisible().catch(() => false)) await tapLoc(keep, 500);
});

// --- 1:45 Reflection USP ---
beat('reflection');
await caption(
  'Before your next room, you reflect on everyone you met — yourself included. One tap each. That loop is iSangha\'s USP.',
  2800,
);
if (!/feedback|karma/.test(page.url())) {
  await safe('open feedback', () => gotoPath('/karma/feedback', 1000));
}
for (let i = 0; i < 6; i++) {
  await safe(`tap ${i}`, async () => {
    const felt = page.getByRole('button', { name: 'Felt safe', exact: true }).locator('visible=true').first();
    if (!(await felt.isVisible().catch(() => false))) return;
    await tapLoc(felt, 450);
    if (i === 1) {
      await safe('detail', async () => {
        const ad = page.getByRole('button', { name: /Add detail/ }).first();
        if (await ad.isVisible().catch(() => false)) {
          await tapLoc(ad, 700);
          // Spot the optional detail USP, then hide so one-tap Next stays enabled
          await wait(900);
          const hide = page.getByText('Hide detail', { exact: true }).first();
          if (await hide.isVisible().catch(() => false)) await tapLoc(hide, 450);
        }
      });
      await safe('sit', async () => {
        const t = page.getByText('Stay in touch?', { exact: true }).first();
        if (await t.isVisible().catch(() => false)) await tapLoc(t, 450);
      });
    }
    // If detail is still open, hide it so Next isn't blocked by required scales
    await safe('hide detail', async () => {
      const hide = page.getByText('Hide detail', { exact: true }).first();
      if (await hide.isVisible().catch(() => false)) await tapLoc(hide, 350);
    });
    const next = page.getByRole('button', { name: /Next:|Finish/ }).locator('visible=true').first();
    if (await next.isVisible().catch(() => false)) await tapLoc(next, 850);
  });
}
await caption('Circle closed. Chat only opens when both people want it.', 1800);
await wait(800);

// --- 2:00 Connections ---
beat('connections');
await caption('No DMs from strangers, ever.', 1200);
await gotoPath('/account/connections', 1000);
await safe('open conn', async () => {
  const row = page.getByText(/Sam|Warren|Connected|Rivera/i).first();
  if (!(await row.isVisible().catch(() => false))) return;
  await tapLoc(row, 800);
  const input = page.getByPlaceholder(/message|Write|Type/i).first();
  if (await input.isVisible().catch(() => false)) {
    await input.fill('Thank you for holding space today');
    await press(/Send/, { dwell: 700, timeout: 4000 });
  }
});
await wait(600);

// --- 2:10 Coach ---
beat('coach');
await caption('The coach remembers what you choose — and you can delete it anytime.', 2000);
await gotoPath('/(tabs)/coach', 1100);
for (let i = 0; i < 3; i++) await safe(`low${i}`, () => press(/Mood Low/, { dwell: 800, timeout: 5000 }));
await wait(1400);
await safe('memory', () => pressText(/What Coach remembers/, { dwell: 1400 }));
await wait(700);
await gotoPath('/(tabs)/coach', 800);
await safe('priya', () => press(/Meet Priya/, { dwell: 1100, timeout: 5000 }));

// --- 2:20 Practitioner + dark ---
beat('dark');
await caption('Practitioners run donation-based sessions. iSangha takes nothing.', 2000);
if (!page.url().includes('practitioners')) await gotoPath('/practitioners/pr-priya', 1100);
await safe('remind', () => press(/Remind me/, { dwell: 900, timeout: 5000 }));
await wait(800);
await gotoPath('/settings', 1000);
await safe('dark mode', () => pressText('Dark', { exact: true, dwell: 1500 }));
await wait(1200);

// --- 2:35 SOS ---
beat('sos');
await caption('SOS always shows crisis lines first, then asks a community listener to join.', 2200);
await safe('arm sos', async () => {
  await gotoPath('/(tabs)/rooms', 1000);
  await openDemoMenu();
  await pressText('Fire SOS listener answer', { exact: true, dwell: 900, timeout: 5000 });
});
await safe('sos', async () => {
  await clearTapBlockers();
  const sos = page.getByRole('button', { name: /SOS, get support now|SOS/ }).first();
  await tapLoc(sos, 1200);
});
await safe('talk', async () => {
  const talk = page.getByRole('button', { name: /Talk to a listener now/ }).first();
  await tapLoc(talk, 1100);
});
await wait(3200);
await safe('close sos', async () => {
  for (const name of [/I'm safe/i, /Close/i, /Done/i]) {
    const b = page.getByRole('button', { name }).first();
    if (await b.isVisible().catch(() => false)) {
      await tapLoc(b, 800);
      break;
    }
  }
});

// --- 2:50 Support ---
beat('support');
await caption("It's free. If it helps, 99 cents a month keeps it running.", 2000);
await gotoPath('/account/support', 1200);
await wait(1200);
await safe('later', () => press(/Maybe later/, { dwell: 900, timeout: 5000 }));

// --- 3:00 End ---
beat('end');
await caption('', 0);
await gotoPath('/(tabs)/rooms', 1400);
await wait(4000);
// Stretch to ~3:00 if the interactive pass finished early
const elapsed = (Date.now() - t0) / 1000;
if (elapsed < 175) {
  const pad = Math.min(55, 180 - elapsed);
  log(`pad ${pad.toFixed(1)}s to reach ~3:00`);
  await wait(Math.round(pad * 1000));
}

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
