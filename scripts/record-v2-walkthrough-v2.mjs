/**
 * PLAN-v2 §6 walkthrough v2 — per-beat Playwright clips, captions below the
 * phone frame, short crossfades. No whole-file time-stretch.
 *
 *   CAPTURE_URL=http://127.0.0.1:43935 OUT=/opt/cursor/artifacts/isangha-v2-walkthrough-v2.mp4 \
 *     node scripts/record-v2-walkthrough-v2.mjs
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const BASE = process.env.CAPTURE_URL ?? 'http://127.0.0.1:43935';
const OUT = process.env.OUT ?? '/opt/cursor/artifacts/isangha-v2-walkthrough-v2.mp4';
const WORK = '/tmp/v2-walk-v2';
const W = 402;
const H = 874;
const CAP_H = 140;
const SCALE = 2;
// Short dissolve — avoid fadeblack (looks like empty frames between scenes).
const XFADE = 0.18;
// Playwright's video drifts 1–3s behind the wall clock, so beats are cut from a
// sync strip painted into the page (bottom rows), not from Date.now() offsets.
const SYNC_PX = 4;
const CROP_BOTTOM = SYNC_PX + 2;

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const log = (...a) => console.log('[v2b]', ...a);

function wrapCaption(s) {
  const words = s.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > 46 && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.join('\n');
}

const browser = await chromium.launch();
const context = await browser.newContext({
  ...devices['iPhone 15 Pro'],
  viewport: { width: W, height: H },
  deviceScaleFactor: SCALE,
  isMobile: true,
  hasTouch: true,
  colorScheme: 'light',
  recordVideo: { dir: path.join(WORK, 'raw'), size: { width: W, height: H } },
});

await context.addInitScript((syncPx) => {
  const kill = () => document.getElementById('error-toast')?.remove();
  const boot = () => {
    kill();
    if (!document.getElementById('v2b-style')) {
      const s = document.createElement('style');
      s.id = 'v2b-style';
      s.textContent = `
        #error-toast{display:none!important;pointer-events:none!important}
        html,body,#root{background:#070B16!important;min-height:100%}
        /* Cover blank remounts until React paints meaningful content */
        #v2b-nav-cover{
          position:fixed;inset:0;z-index:2147483646;background:#070B16;
          pointer-events:none;opacity:1;transition:opacity .2s ease
        }
        #v2b-nav-cover.v2b-hide{opacity:0}
      `;
      document.head.appendChild(s);
    }
    ensureSync();
  };
  // Beat sync strip: white while a beat is live, cropped out of every clip.
  // Hard navigations inside a beat load a fresh document, so the state lives in
  // sessionStorage and is painted inline before any stylesheet loads.
  const ensureSync = () => {
    if (document.getElementById('v2b-sync')) return;
    let live = false;
    try {
      live = sessionStorage.getItem('v2b-sync') === 'on';
    } catch {}
    const m = document.createElement('div');
    m.id = 'v2b-sync';
    m.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${syncPx}px;z-index:2147483647;pointer-events:none;background:${live ? '#fff' : '#000'}`;
    document.documentElement.appendChild(m);
  };
  if (document.documentElement) ensureSync();
  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot);
  setInterval(kill, 200);
  new MutationObserver(kill).observe(document.documentElement, { childList: true, subtree: true });
}, SYNC_PX);

const page = await context.newPage();
const videoOrigin = Date.now();
const wait = (ms) => page.waitForTimeout(ms);

async function clearTapBlockers() {
  await page.evaluate(() => document.getElementById('error-toast')?.remove()).catch(() => {});
}

/**
 * Keep the dark cover up until the destination UI is really painted, then
 * lift it. Playwright can see DOM text under an opaque cover — so we also
 * wait for network idle + a settle delay before removing the cover.
 */
async function waitUntilPainted(readyText = null, timeout = 20_000) {
  if (readyText) {
    await page.getByText(readyText).first().waitFor({ state: 'visible', timeout }).catch(() => {});
  } else {
    await page
      .waitForFunction(() => (document.body?.innerText || '').trim().length > 60, null, {
        timeout,
      })
      .catch(() => {});
  }
  await page.waitForLoadState('networkidle', { timeout: 12_000 }).catch(() => {});
  await wait(550);
  await page.evaluate(() => {
    const el = document.getElementById('v2b-nav-cover');
    if (el) {
      el.classList.add('v2b-hide');
      el.remove();
    }
  }).catch(() => {});
  await wait(450);
}

/**
 * Full remount navigation. Prefer calling BETWEEN beats so the dark cover
 * never appears under a caption. `cover:false` skips the splash when already
 * inside a beat (still waits for paint).
 */
async function softGoto(urlPath, { readyText = null, timeout = 30_000, cover = true } = {}) {
  const target = urlPath.startsWith('http') ? urlPath : `${BASE}${urlPath}`;
  if (cover) {
    await page.evaluate(() => {
      let el = document.getElementById('v2b-nav-cover');
      if (!el) {
        el = document.createElement('div');
        el.id = 'v2b-nav-cover';
        document.documentElement.appendChild(el);
      }
      el.classList.remove('v2b-hide');
    }).catch(() => {});
  }
  await page.goto(target, { waitUntil: 'domcontentloaded', timeout });
  await waitUntilPainted(readyText, timeout);
}

async function tapLoc(loc, dwell = 500) {
  await clearTapBlockers();
  await loc.waitFor({ state: 'visible', timeout: 16_000 });
  await loc.tap({ force: true, timeout: 8000 });
  await wait(dwell);
}

async function press(name, { exact = false, dwell = 550, timeout = 16_000 } = {}) {
  const loc = page.getByRole('button', { name, exact }).locator('visible=true').first();
  await loc.waitFor({ state: 'visible', timeout });
  await tapLoc(loc, dwell);
}

async function pressText(text, { exact = false, dwell = 550 } = {}) {
  const loc = page.getByText(text, { exact }).locator('visible=true').first();
  await tapLoc(loc, dwell);
}

async function fillPh(placeholder, value) {
  await page.getByPlaceholder(placeholder).first().fill(value);
}

async function demo(fn) {
  await page.evaluate(async (op) => {
    const api = window.__isanghaDemo;
    if (!api) throw new Error('__isanghaDemo missing');
    if (op === 'warn1') api.fireDemoWarning(1, 'u4');
    if (op === 'warn2') api.fireDemoWarning(2, 'u4');
    if (op === 'warn3') api.fireDemoWarning(3, 'u4');
    if (op === 'sosArm') api.setDemoSosForceAnswer(true);
  }, fn);
  await wait(350);
}

/** In-call dock (avoids hidden marketing copy that also contains "Live"). */
async function waitForInCall(timeout = 15_000) {
  await page
    .getByRole('button', { name: /^(Mute|Unmute|Camera)$/ })
    .locator('visible=true')
    .first()
    .waitFor({ state: 'visible', timeout });
}

async function waitForJoinNowEnabled(timeout = 20_000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const join = page.getByRole('button', { name: 'Join now', exact: true }).locator('visible=true').first();
    if ((await join.isVisible().catch(() => false)) && !(await join.isDisabled())) return join;
    await wait(200);
  }
  throw new Error('Join now never became enabled');
}

const beats = [];
let beatIx = 0;

async function startBeat(id, caption) {
  beatIx += 1;
  const dir = path.join(WORK, `beat-${String(beatIx).padStart(2, '0')}-${id}`);
  fs.mkdirSync(dir, { recursive: true });
  // Let the destination settle before the beat goes live.
  await wait(650);
  await page
    .evaluate(() => {
      sessionStorage.setItem('v2b-sync', 'on');
      const m = document.getElementById('v2b-sync');
      if (m) m.style.background = '#fff';
    })
    .catch(() => {});
  const startOffset = (Date.now() - videoOrigin) / 1000;
  log(`beat ${beatIx}`, id, `@${startOffset.toFixed(1)}s —`, caption.slice(0, 56));
  return { id, caption, dir, startOffset, t0: Date.now() };
}

/** Tiny scroll so static screens never sit frozen >3s. */
async function microScroll(dy = 120) {
  await page.mouse.wheel(0, dy).catch(() => {});
  await wait(280);
  await page.mouse.wheel(0, -Math.round(dy * 0.7)).catch(() => {});
  await wait(220);
}

async function endBeat(meta) {
  const still = path.join(meta.dir, 'still.png');
  await page.screenshot({ path: still, animations: 'disabled' }).catch(() => {});
  await page
    .evaluate(() => {
      sessionStorage.setItem('v2b-sync', 'off');
      const m = document.getElementById('v2b-sync');
      if (m) m.style.background = '#000';
    })
    .catch(() => {});
  const endOffset = (Date.now() - videoOrigin) / 1000;
  const elapsed = endOffset - meta.startOffset;
  beats.push({ ...meta, endOffset, elapsed });
  log(`  … ${elapsed.toFixed(1)}s`);
}

// ---------- Journey ----------
log('goto', BASE);
await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120_000 });
await page.evaluate(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('isangha-theme-mode', 'light');
});
await page.reload({ waitUntil: 'networkidle' });
await wait(1400);

// Intro value cards — snap full sentences only (no mid-scroll frames)
{
  await page.getByText(/small, free space to be heard/i).first().waitFor({ state: 'visible', timeout: 15_000 });
  const b = await startBeat(
    'intro',
    'iSangha is a small, free space to be heard. No feeds, no followers, no swiping.',
  );
  await wait(2160); // full first title card
  await press('Continue', { exact: true, dwell: 200 });
  await page.getByText(/Matched into capped rooms/i).first().waitFor({ state: 'visible', timeout: 5000 });
  await wait(2160); // full second title card
  await press('Continue', { exact: true, dwell: 200 });
  await page.getByText(/Be seen, or just be heard/i).first().waitFor({ state: 'visible', timeout: 5000 });
  await wait(1800);
  await press(/Get started/, { dwell: 900 });
  await page.getByText(/Create your account/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  await endBeat(b);
}

// Alias quiet-river + OTP + guidelines
{
  await page.getByText(/Create your account/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  const b = await startBeat('alias', 'You join under an alias. Real names stay private.');
  await fillPh('First and last name', 'quiet-river');
  await wait(900);
  await fillPh('you@example.com', 'riya@example.com');
  await wait(350);
  await page.getByText(/I'll be kind/i).first().click({ force: true });
  await wait(250);
  await press('Continue', { exact: true, dwell: 800 });
  await page.getByRole('textbox', { name: 'Verification code' }).waitFor({ state: 'visible', timeout: 10_000 });
  await wait(500);
  await page.getByRole('textbox', { name: 'Verification code' }).fill('123456');
  await wait(350);
  await press('Verify', { exact: true, dwell: 1000 });
  await page.getByText(/I agree/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  await wait(400);
  await press(/I agree/, { dwell: 900 });
  await endBeat(b);
}

// Soul Sync (UI label — caption matches UI, not "Core Sync")
{
  await page.getByText(/Soul Sync|Begin/i).first().waitFor({ state: 'visible', timeout: 12_000 }).catch(() => {});
  const b = await startBeat(
    'coresync',
    'Soul Sync asks a few honest questions so we can place you with people who get it.',
  );
  await press('Begin', { exact: true, dwell: 800 }).catch(async () => {
    await wait(200);
  });
  const picks = [
    ['Anxiety'],
    ['Listen more'],
    ['Evenings'],
    ['Important'],
    ['Spirituality'],
    ['English'],
    ['25–34'],
  ];
  for (const labels of picks) {
    let picked = false;
    for (const label of labels) {
      const radio = page.getByRole('radio', { name: label, exact: true }).first();
      if (await radio.isVisible().catch(() => false)) {
        await tapLoc(radio, 280);
        picked = true;
        break;
      }
      const chip = page.getByText(label, { exact: true }).locator('visible=true').first();
      if (await chip.isVisible().catch(() => false)) {
        await tapLoc(chip, 280);
        picked = true;
        break;
      }
    }
    if (!picked) log('  warn: no chip for', labels[0]);
    // Wait until primary is enabled (required answers)
    const next = page.getByRole('button', { name: /^(Next|Save & continue)$/ }).first();
    for (let i = 0; i < 20; i++) {
      if ((await next.isVisible().catch(() => false)) && !(await next.isDisabled())) break;
      await wait(150);
    }
    await tapLoc(next, 750);
    await wait(280);
  }
  await wait(500);
  await press(/Explore rooms/, { dwell: 1000 });
  await page.getByText(/Find my room/i).first().waitFor({ state: 'visible', timeout: 15_000 });
  await endBeat(b);
}

// Rooms — caption matches live %
{
  await page.getByText(/Find my room/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  let matchCaption =
    "Rooms are capped at five. You're matched in — Sangha Live shows your match.";
  const pct = await page.evaluate(() => {
    const t = document.body.innerText;
    const m = t.match(/(\d{2,3})%\s*match/i);
    return m ? m[1] : null;
  });
  if (pct) {
    matchCaption = `Rooms are capped at five. You're matched in — Sangha Live shows a ${pct}% match.`;
  }
  const b = await startBeat('rooms', matchCaption);
  await wait(900);
  await microScroll(130);
  await wait(700);
  await page.getByText(/Sangha Live|95%|match/i).first().tap({ force: true }).catch(() => {});
  await wait(600);
  await microScroll(90);
  await wait(800);
  await endBeat(b);
}

// Call — join, mute, camera
{
  await press('Find my room', { exact: true, dwell: 900 });
  const join = await waitForJoinNowEnabled(20_000);
  await tapLoc(join, 1400);
  await page.waitForURL(/\/rooms\/call/, { timeout: 18_000 }).catch(() => {});
  await waitForInCall(15_000);
  const b = await startBeat(
    'call',
    "Your camera's off unless you choose to turn it on. Be seen, or just be heard.",
  );
  await wait(350);
  await press('Mute', { exact: true, dwell: 450 });
  await press('Unmute', { exact: true, dwell: 450 });
  await press('Camera', { exact: true, dwell: 500 });
  await press('Camera', { exact: true, dwell: 450 });
  await wait(400);
  await endBeat(b);
}

// In-call safety on Sam: warn 1 → 2 muted → 3 removed
{
  await waitForInCall(10_000);
  const b = await startBeat(
    'safety',
    "Safety listening flags abuse. Three warnings and you're out of the room.",
  );
  await demo('warn1');
  await page.getByText(/warning 1 of 3/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  await wait(3360);
  await demo('warn2');
  await page.getByText(/warning 2 of 3|mic is muted/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  await wait(3360);
  await demo('warn3');
  await page.getByText(/was removed/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  await wait(3360);
  await endBeat(b);
}

// Reflection USP — Stay in touch with Sam
{
  await press('Leave', { exact: true, dwell: 500 });
  await press(/Leave and reflect/, { dwell: 1000 });
  await page.getByRole('button', { name: 'Felt safe', exact: true }).first().waitFor({
    state: 'visible',
    timeout: 15_000,
  });
  const b = await startBeat(
    'reflection',
    "Before your next room, you reflect on everyone you met — yourself included. One tap each. That loop is iSangha's USP.",
  );
  await wait(400);
  for (let i = 0; i < 8; i++) {
    const heading = await page.evaluate(() => document.body.innerText.slice(0, 600));
    const felt = page.getByRole('button', { name: 'Felt safe', exact: true }).first();
    if (!(await felt.isVisible().catch(() => false))) break;
    // Subject card uses full name; avoid matching "Next: Sam" on the prior step.
    const isSam = /Sam Rivera/.test(heading) && /How did Sam show up/i.test(heading);
    await tapLoc(felt, 450);
    // Do not match "Finish later" — only "Next: …" or exact Finish.
    const next = page
      .getByRole('button', { name: /^Next:/ })
      .or(page.getByRole('button', { name: 'Finish', exact: true }))
      .first();
    for (let w = 0; w < 25; w++) {
      if ((await next.isVisible().catch(() => false)) && !(await next.isDisabled())) break;
      await wait(120);
    }
    if (isSam) {
      const row = page.locator('[role=switch]').first();
      await row.tap({ force: true });
      await wait(300);
      const on = await page.evaluate(
        () => document.querySelector('input[aria-label="Stay in touch?"]')?.checked === true,
      );
      if (!on) {
        await row.tap({ force: true });
        await wait(300);
      }
      log(
        '  stay-in-touch',
        await page.evaluate(
          () => document.querySelector('input[aria-label="Stay in touch?"]')?.checked,
        ),
      );
    }
    if (await next.isVisible().catch(() => false)) await tapLoc(next, 750);
    await wait(350);
  }
  await wait(500);
  // Karma celebration is a Modal — wait for it to auto-dismiss before tabs are usable.
  for (let i = 0; i < 20; i++) {
    const celebrating = await page.getByText(/\+25 karma|caring for your circle/i).isVisible().catch(() => false);
    if (!celebrating) break;
    await wait(300);
  }
  await endBeat(b);
}

async function openMeConnections() {
  for (let i = 0; i < 35; i++) {
    const celebrating = await page
      .getByText(/\+25 karma|caring for your circle/i)
      .locator('visible=true')
      .first()
      .isVisible()
      .catch(() => false);
    if (!celebrating) break;
    await wait(300);
  }
  const meTab = page.getByRole('tab', { name: /^Me$/i }).locator('visible=true').first();
  if (await meTab.isVisible().catch(() => false)) {
    await meTab.tap({ force: true });
    await wait(1200);
  }
  const onAccount = await page
    .getByText(/Your journey/i)
    .locator('visible=true')
    .first()
    .isVisible()
    .catch(() => false);
  if (!onAccount) {
    await softGoto('/account', { readyText: /Your journey|Connections/i, timeout: 15_000 });
  }
  const connRow = page
    .getByRole('button', { name: 'Connections', exact: true })
    .locator('visible=true')
    .first();
  if (await connRow.isVisible().catch(() => false)) {
    await tapLoc(connRow, 650);
    await page.waitForURL(/connections/, { timeout: 12_000 }).catch(() => {});
  } else {
    await softGoto('/account/connections', { readyText: /Sam Rivera|No connections|Connected after/i });
  }
  await wait(800);
}

// Me → Connections → chat with Sam
{
  await openMeConnections();
  let empty = await page.getByText(/No connections yet/i).isVisible().catch(() => false);
  if (empty) {
    log('  connections empty — retry stay-in-touch via demo jump + Reflect CTA');
    await page.getByRole('tab', { name: /^Rooms$/i }).first().tap({ force: true }).catch(() => {});
    await wait(500);
    await page.evaluate(() => window.__isanghaDemo?.jumpToPostCallDemo?.());
    await wait(600);
    await press(/Reflect/, { dwell: 1100 }).catch(async () => {
      await softGoto('/karma/feedback', { readyText: /Felt safe|How did/i });
    });
    for (let i = 0; i < 8; i++) {
      const body = await page.evaluate(() => document.body.innerText);
      const felt = page.getByRole('button', { name: 'Felt safe', exact: true }).first();
      if (!(await felt.isVisible().catch(() => false))) break;
      const isSam = /Sam Rivera/.test(body) && /How did Sam show up/i.test(body);
      await tapLoc(felt, 400);
      const next = page
        .getByRole('button', { name: /^Next:/ })
        .or(page.getByRole('button', { name: 'Finish', exact: true }))
        .first();
      for (let w = 0; w < 25; w++) {
        if ((await next.isVisible().catch(() => false)) && !(await next.isDisabled())) break;
        await wait(120);
      }
      if (isSam) {
        const row = page.locator('[role=switch]').first();
        await row.tap({ force: true });
        await wait(280);
        const on = await page.evaluate(
          () => document.querySelector('input[aria-label="Stay in touch?"]')?.checked === true,
        );
        if (!on) {
          await row.tap({ force: true });
          await wait(280);
        }
      }
      if (await next.isVisible().catch(() => false)) await tapLoc(next, 700);
    }
    await wait(800);
    await openMeConnections();
    empty = await page.getByText(/No connections yet/i).isVisible().catch(() => false);
  }
  if (empty) {
    // Last resort: persisted connection may need a soft client navigate
    await softGoto('/account/connections', { readyText: /Sam Rivera|Connections|No connections/i });
  }
  // Hold on Connections list with Sam visible (not Rooms while Me is selected)
  await page.getByText(/No DMs|Connected after a room|Sam Rivera/i).first().waitFor({
    state: 'visible',
    timeout: 12_000,
  });
  const row = page.getByText('Sam Rivera', { exact: true }).first();
  await row.waitFor({ state: 'visible', timeout: 12_000 });
  const b = await startBeat(
    'connections',
    'No DMs from strangers, ever. Mutual Stay-in-touch unlocks a 1:1.',
  );
  await wait(900);
  await microScroll(80);
  await wait(700);
  await tapLoc(row, 800);
  const input = page.getByPlaceholder(/message|Write|Type|Share|mind/i).first();
  await input.waitFor({ state: 'visible', timeout: 8000 });
  await wait(500);
  await input.click();
  const msg = 'Thank you for holding space today';
  // fill() updates React controlled state (pressSequentially often leaves Send disabled)
  await input.fill(msg);
  await page.evaluate(() => {
    const el = document.activeElement;
    if (el && 'scrollLeft' in el) el.scrollLeft = 0;
  });
  await wait(600);
  const sendBtn = page.getByRole('button', { name: /^Send$/i }).locator('visible=true').first();
  await sendBtn.waitFor({ state: 'visible', timeout: 5000 });
  for (let i = 0; i < 20; i++) {
    if (!(await sendBtn.isDisabled().catch(() => true))) break;
    await wait(100);
  }
  await sendBtn.click({ force: true });
  await wait(400);
  // Message must land in the thread (input clears after send)
  await page
    .locator('div,span,p')
    .filter({ hasText: /^Thank you for holding space today$/ })
    .first()
    .waitFor({ state: 'visible', timeout: 8000 });
  await wait(2200);
  await endBeat(b);
}

// Coach — stay on Coach tab only (no memory route = no dark underlay flash). ~8-9s.
{
  await page.getByRole('button', { name: /Back/i }).first().click({ force: true }).catch(() => {});
  await wait(300);
  const coachTab = page.getByRole('tab', { name: /^Coach$/i }).first();
  if (await coachTab.isVisible().catch(() => false)) {
    await coachTab.click({ force: true });
    await page.waitForURL(/coach/, { timeout: 10_000 }).catch(() => {});
  } else {
    await softGoto('/coach', { readyText: /How are you today/i });
  }
  await page.getByText(/How are you today/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  await waitUntilPainted(/How are you today/i);
  const b = await startBeat(
    'coach',
    'The coach remembers what you choose — and you can delete it anytime.',
  );
  await wait(600);
  await press(/Mood Low/, { dwell: 650 }).catch(async () => {
    await pressText('Low', { exact: true, dwell: 650 });
  });
  await page.getByText(/Logged|take it gently|Glad|Check-in/i).first().waitFor({
    state: 'visible',
    timeout: 4000,
  }).catch(() => {});
  await wait(1920); // toast + check-in visible
  await press(/Mood Okay/, { dwell: 550 }).catch(async () => {
    await pressText('Okay', { exact: true, dwell: 550 });
  });
  await wait(900);
  // Let check-in toast clear before opening memory (avoids toast-over-modal)
  await wait(900);
  await press(/What Coach remembers/, { dwell: 400 }).catch(() => {});
  const onMemory = await page.getByText(/Coach memory|Forget everything/i).first().isVisible().catch(() => false);
  if (onMemory) {
    await waitUntilPainted(/Coach memory|Forget everything/i);
    await wait(1600);
    await page.getByRole('button', { name: /Back/i }).first().click({ force: true }).catch(() => {});
    await page.getByText(/How are you today/i).first().waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
    await wait(400);
  } else {
    await wait(800);
  }
  await endBeat(b);
}

// Practitioner — navigate BETWEEN beats so cover never sits under a caption
{
  await softGoto('/practitioners/pr-priya', { readyText: /Priya|Remind me|donation/i });
  await waitUntilPainted(/Priya|Remind me/i);
  await wait(400);
  const b = await startBeat(
    'practitioner',
    'Practitioners run donation-based sessions. iSangha takes nothing.',
  );
  await wait(700);
  await microScroll(160);
  await wait(500);
  await press(/Remind me/, { dwell: 500 }).catch(() => {});
  // Short toast — don't hold under the reminder banner
  await wait(700);
  await microScroll(80);
  await wait(400);
  await endBeat(b);
}
// Dark mode: start LIGHT inside the beat, then flip to Dark so the UI change is visible.
{
  await softGoto('/settings', { readyText: /Dark|Appearance|Theme/i });
  await waitUntilPainted(/Appearance|Dark/i);
  await wait(250);
  const lightOpt = page.getByRole('button', { name: /^Light$/i }).locator('visible=true').first();
  if (await lightOpt.isVisible().catch(() => false)) {
    await lightOpt.click({ force: true });
  } else {
    await pressText('Light', { exact: true, dwell: 400 });
  }
  await page.getByText(/Using light appearance/i).first().waitFor({ state: 'visible', timeout: 6000 });
  await wait(350);
  const b = await startBeat('dark', 'Flip to dark mode anytime in Settings.');
  await wait(700); // light UI visible under caption
  const darkOpt = page.getByRole('button', { name: /^Dark$/i }).locator('visible=true').first();
  if (await darkOpt.isVisible().catch(() => false)) {
    await darkOpt.click({ force: true });
  } else {
    await pressText('Dark', { exact: true, dwell: 500 });
  }
  await page.getByText(/Using dark appearance/i).first().waitFor({ state: 'visible', timeout: 6000 });
  await wait(1600); // dark UI after flip
  await endBeat(b);
}

// SOS full flow: crisis lines → Talk → countdown → Maya
{
  await softGoto('/rooms', { readyText: /Find my room/i });
  await page.getByText(/Find my room/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  await demo('sosArm');
  async function openSosSheet() {
    await page.getByLabel('SOS, get support now').first().click({ force: true });
    await wait(800);
    if (!(await page.getByText(/You're not alone/i).first().isVisible().catch(() => false))) {
      await page.evaluate(() => {
        const b = [...document.querySelectorAll('button,[role=button]')].find(
          (x) => x.getAttribute('aria-label') === 'SOS, get support now',
        );
        b?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      });
      await wait(800);
    }
  }
  await openSosSheet();
  await page.getByText(/You're not alone/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  await page.getByText(/Crisis lines/i).first().waitFor({ state: 'visible', timeout: 8000 });
  await waitUntilPainted(/Crisis lines/i);
  await wait(250);
  const b = await startBeat(
    'sos',
    'SOS always shows crisis lines first, then asks a community listener to join within five minutes.',
  );
  await wait(700); // crisis lines — keep readable, not a long freeze
  await microScroll(90);
  await wait(450);
  async function mouseClickRole(name) {
    const loc = page.getByRole('button', { name }).first();
    await loc.waitFor({ state: 'visible', timeout: 10_000 });
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    const box = await loc.boundingBox();
    if (!box) throw new Error('no box for ' + name);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await wait(400);
  }
  await mouseClickRole(/Talk to a listener now/i);
  for (let i = 0; i < 6; i++) {
    if (await page.getByText(/Connecting you to a listener/i).isVisible().catch(() => false)) break;
    await mouseClickRole(/Talk to a listener now/i).catch(() => {});
    await wait(350);
  }
  await page.getByText(/Connecting you to a listener/i).first().waitFor({ state: 'visible', timeout: 10_000 });
  await wait(1600); // countdown visible
  await microScroll(40);
  await wait(900);
  try {
    await mouseClickRole(/listener answers now/i);
  } catch {
    await page.evaluate(() => window.__isanghaDemo?.setDemoSosForceAnswer?.(true));
    await wait(700);
  }
  await page.getByText(/is joining/i).first().waitFor({ state: 'visible', timeout: 12_000 });
  await wait(2200); // Maya joining
  await microScroll(50);
  await wait(1400);
  await mouseClickRole(/^Close$/i).catch(() => mouseClickRole(/I'm safe/i));
  await wait(500);
  await endBeat(b);
}

// Support
{
  await softGoto('/account/support', { readyText: /Support iSangha|Maybe later|\$0\.99/i });
  await waitUntilPainted(/Support iSangha|Maybe later/i);
  await wait(400);
  const b = await startBeat(
    'support',
    "It's free. If it helps, 99 cents a month keeps it running.",
  );
  await wait(500);
  await microScroll(120);
  await wait(450);
  await press(/Maybe later/, { dwell: 500 }).catch(() => {});
  await wait(450);
  await endBeat(b);
}

// End on rooms — keep short (~3s) with a light scroll
{
  await softGoto('/rooms', { readyText: /Find my room/i });
  await waitUntilPainted(/Find my room/i);
  await wait(400);
  const b = await startBeat('end', '');
  await wait(900);
  await microScroll(120);
  await wait(1100);
  await endBeat(b);
}

const videoPath = await page.video().path();
await context.close();
await browser.close();
log('raw video', videoPath);

fs.writeFileSync(path.join(WORK, 'timeline.json'), JSON.stringify(beats, null, 2));

const rawMp4 = path.join(WORK, 'raw-full.mp4');
execSync(`ffmpeg -y -i "${videoPath}" -c:v libx264 -pix_fmt yuv420p -an "${rawMp4}"`, {
  stdio: 'inherit',
});

/** Video-time [start, end] of each beat, read from the white sync strip. */
function detectSyncWindows(mp4) {
  const py = path.join(WORK, 'sync-detect.py');
  fs.writeFileSync(
    py,
    `#!/usr/bin/env python3
import json, subprocess, sys
inp, w, h, rows = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
num, den = subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
  '-show_entries','stream=r_frame_rate','-of','csv=p=0', inp], text=True).strip().split('/')
fps = float(num) / float(den)
# Convert before cropping: on yuv420p ffmpeg rounds an odd crop height down,
# which silently changes the bytes per frame.
raw = subprocess.check_output(['ffmpeg','-v','error','-i',inp,'-vf',
  f'format=gray,crop={w}:{rows}:0:{h-rows}','-f','rawvideo','-'])
size = w * rows
on = [sum(raw[i:i+size]) / size > 128 for i in range(0, len(raw) - size + 1, size)]
runs, s = [], None
for i, v in enumerate(on):
  if v and s is None: s = i
  if not v and s is not None: runs.append([s / fps, i / fps]); s = None
if s is not None: runs.append([s / fps, len(on) / fps])
# Blank documents flash white for <0.5s on hard navigations; beats run >2s.
print(json.dumps([r for r in runs if r[1] - r[0] >= 1.0]))
`,
  );
  try {
    return JSON.parse(execSync(`python3 "${py}" "${mp4}" ${W} ${H} ${SYNC_PX - 1}`).toString());
  } catch (e) {
    log('sync detect failed', e.message);
    return [];
  }
}

const syncWindows = detectSyncWindows(rawMp4);
const useSync = syncWindows.length === beats.length;
log(
  useSync
    ? `sync strip: ${syncWindows.length} beat windows`
    : `sync strip found ${syncWindows.length} windows for ${beats.length} beats — falling back to wall clock`,
);
beats.forEach((b, i) => {
  if (useSync) [b.videoStart, b.videoEnd] = syncWindows[i];
});
fs.writeFileSync(path.join(WORK, 'timeline.json'), JSON.stringify(beats, null, 2));

/** Trim leading/trailing near-empty (black or white) frames from a phone clip.
 *  Requires a sustained content run so a brief prior-screen bleed + softGoto
 *  flash (content→white→black→UI) does not keep the empty mid-start frames.
 */
function trimEmptyEnds(inClip, outClip) {
  const py = path.join(WORK, `trim-${path.basename(inClip)}.py`);
  fs.writeFileSync(
    py,
    `#!/usr/bin/env python3
import subprocess, statistics, shutil, sys
inp, outp = sys.argv[1], sys.argv[2]
dur = float(subprocess.check_output([
  'ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1', inp
], text=True).strip())
def empty(t):
  raw = subprocess.check_output([
    'ffmpeg','-v','error','-ss',f'{t:.2f}','-i',inp,'-frames:v','1',
    '-vf','scale=48:64','-f','rawvideo','-pix_fmt','rgb24','pipe:1'
  ])
  means = [(raw[i]+raw[i+1]+raw[i+2])/3 for i in range(0,len(raw),3)]
  avg = sum(means)/len(means)
  var = statistics.pvariance(means) if len(means)>1 else 0
  # Flat nav covers only (#070B16 / white flash) — dark-theme screens like
  # Settings average ~36 and must never be trimmed as "empty".
  return (avg < 14 and var < 25) or (avg > 250 and var < 25)
step = 0.05
need = 6
times = [round(i*step, 2) for i in range(0, max(1, int(dur/step)))]
# True = empty
flags = [empty(t) for t in times]
# Prior-screen bleed + softGoto flash often sits in the first ~2s as
# content→white→black→UI. Cut after the last empty sample in that window.
early_end = None
for i, t in enumerate(times):
  if t > 2.0: break
  if flags[i]:
    early_end = i
start_from = (early_end + 1) if early_end is not None else 0
start_i = None
run = 0
for i in range(start_from, len(flags)):
  if not flags[i]:
    run += 1
    if run >= need:
      start_i = i - need + 1
      break
  else:
    run = 0
if start_i is None:
  shutil.copyfile(inp, outp); print('no sustained content', inp); raise SystemExit(0)
end_i = start_i
run = 0
for i in range(len(flags)-1, start_i-1, -1):
  if not flags[i]:
    run += 1
    if run >= 4:
      end_i = i
      break
  else:
    run = 0
start = max(0.0, times[start_i])
end = min(dur, times[end_i] + step)
length = max(0.8, end - start)
subprocess.check_call([
  'ffmpeg','-y','-i',inp,'-ss',f'{start:.3f}','-t',f'{length:.3f}',
  '-c:v','libx264','-pix_fmt','yuv420p','-an', outp
], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print(f'trim {inp}: {start:.2f}->{end:.2f} ({length:.2f}s)')
`,
  );
  try {
    execSync(`python3 "${py}" "${inClip}" "${outClip}"`, { stdio: 'inherit' });
  } catch {
    fs.copyFileSync(inClip, outClip);
  }
}

const clipFiles = [];
for (let i = 0; i < beats.length; i++) {
  const start = Math.max(0, useSync ? beats[i].videoStart : beats[i].startOffset);
  const dur = Math.max(1.1, useSync ? beats[i].videoEnd - beats[i].videoStart : beats[i].elapsed);
  const clipRaw = path.join(WORK, `clip-raw-${String(i + 1).padStart(2, '0')}.mp4`);
  const clip = path.join(WORK, `clip-${String(i + 1).padStart(2, '0')}.mp4`);
  // Accurate seek: -ss after -i (input -ss keyframe-seeks early and desyncs captions).
  execSync(
    `ffmpeg -y -i "${rawMp4}" -ss ${start.toFixed(3)} -t ${dur.toFixed(3)} -c:v libx264 -pix_fmt yuv420p -an "${clipRaw}"`,
    { stdio: 'inherit' },
  );
  trimEmptyEnds(clipRaw, clip);
  const framed = path.join(WORK, `framed-${String(i + 1).padStart(2, '0')}.mp4`);
  const canvasH = H + CAP_H;
  // Drop the sync strip rows; the caption band colour fills them.
  let vf = `crop=${W}:${H - CROP_BOTTOM}:0:0,pad=${W}:${canvasH}:0:0:color=0x0A0F1E`;
  if (beats[i].caption) {
    const capFile = path.join(WORK, `cap-${String(i + 1).padStart(2, '0')}.txt`);
    fs.writeFileSync(capFile, wrapCaption(beats[i].caption));
    vf += `,drawtext=textfile='${capFile}':fontcolor=0xE8EEF9:fontsize=13:x=(w-text_w)/2:y=${H + 24}:line_spacing=6`;
  }
  execSync(
    `ffmpeg -y -i "${clip}" -vf "${vf},scale=${W * SCALE}:${canvasH * SCALE}:flags=lanczos" -c:v libx264 -pix_fmt yuv420p -an "${framed}"`,
    { stdio: 'inherit' },
  );
  clipFiles.push(framed);
}

if (clipFiles.length === 1) {
  fs.copyFileSync(clipFiles[0], OUT);
} else {
  let filter = '';
  let prev = '[0:v]';
  let offset = 0;
  const inputs = clipFiles.map((f) => `-i "${f}"`).join(' ');
  const durs = clipFiles.map((f) =>
    Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${f}"`).toString().trim()),
  );
  for (let i = 1; i < clipFiles.length; i++) {
    offset += Math.max(0.15, durs[i - 1] - XFADE);
    const out = i === clipFiles.length - 1 ? '[vout]' : `[v${i}]`;
    // Soft fade between ready scenes — no fadeblack empty frames.
    filter += `${prev}[${i}:v]xfade=transition=fade:duration=${XFADE}:offset=${offset.toFixed(3)}${out};`;
    prev = out;
  }
  filter = filter.replace(/;$/, '');
  execSync(
    `ffmpeg -y ${inputs} -filter_complex "${filter}" -map "[vout]" -c:v libx264 -pix_fmt yuv420p -movflags +faststart "${OUT}"`,
    { stdio: 'inherit' },
  );
}

const finalDur = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${OUT}"`)
  .toString()
  .trim();
log('wrote', OUT, 'duration', Number(finalDur).toFixed(1), 's');

let acc = 0;
const report = beats.map((b, i) => {
  const start = acc;
  const d = Number(
    execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${clipFiles[i]}"`)
      .toString()
      .trim(),
  );
  acc += Math.max(0.15, d - (i < clipFiles.length - 1 ? XFADE : 0));
  return {
    id: b.id,
    caption: b.caption,
    startSec: +start.toFixed(1),
    durationSec: +d.toFixed(1),
    still: path.join(b.dir, 'still.png'),
  };
});
fs.writeFileSync(path.join(WORK, 'beat-report.json'), JSON.stringify(report, null, 2));
fs.writeFileSync('/opt/cursor/artifacts/isangha-v2-walkthrough-v2-beats.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
