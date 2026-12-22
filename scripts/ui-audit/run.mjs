#!/usr/bin/env node
/**
 * iSangha automated UI/UX audit.
 *
 * Serves a static web export (SPA fallback), logs in through the Google
 * mock, visits every route enumerated from apps/mobile/app at phone
 * viewports, screenshots each, and checks for: console/page errors,
 * horizontal overflow, viewport-clipped elements, overlapping interactive
 * elements, touch targets < 44pt, text truncation/clipping, pill/chip
 * row spacing inconsistency, content hidden under the tab bar/composer,
 * empty screens, broken images and interactive elements with no
 * accessible name (a11y-label).
 *
 * Usage:
 *   node scripts/ui-audit/run.mjs [--export-dir <dir>] [--out <dir>]
 *        [--base <url>] [--routes /home,/feeds] [--viewports 390x844,360x740]
 *        [--no-screenshots] [--no-fail]
 * Defaults: --export-dir ../isangha-web-audit (relative to repo root),
 *           --out scripts/ui-audit/report
 * Exit code 1 when any error-severity issue is found (unless --no-fail).
 */
import { createServer } from 'node:http';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const exportDir = path.resolve(repoRoot, arg('--export-dir', '../isangha-web-audit'));
const outDir = path.resolve(repoRoot, arg('--out', 'scripts/ui-audit/report'));
const baseArg = arg('--base', null);
const onlyRoutes = arg('--routes', null)?.split(',').map((r) => r.trim()).filter(Boolean);
const viewports = arg('--viewports', '390x844,360x740')
  .split(',')
  .map((v) => {
    const [width, height] = v.split('x').map(Number);
    return { name: v, width, height };
  });
const screenshots = !args.includes('--no-screenshots');
const noFail = args.includes('--no-fail');

/* ---------------------------------------------------------------- routes */
// Sample params for dynamic segments, from seed data.
const SAMPLE_PARAMS = {
  'chat/[connectionId]': 'c1',
  'courses/[slug]': '7-day-meditation',
  'feeds/[id]': 'f1',
  'practices/[slug]': 'breath-basics',
  'practitioners/[id]': 'pr-priya',
  'rooms/[id]': 'r1',
};

function enumerateRoutes() {
  const appDir = path.join(repoRoot, 'apps/mobile/app');
  const routes = [];
  const walk = (dir, rel) => {
    for (const entry of readdirSync(dir).sort()) {
      const full = path.join(dir, entry);
      const relPath = rel ? `${rel}/${entry}` : entry;
      if (statSync(full).isDirectory()) {
        walk(full, relPath);
        continue;
      }
      if (!entry.endsWith('.tsx')) continue;
      const name = entry.replace(/\.tsx$/, '');
      if (name === '_layout' || name === '+html') continue;
      let segments = (rel ? rel.split('/') : []).concat(name === 'index' ? [] : [name]);
      // Strip route groups like (tabs).
      segments = segments.filter((s) => !(s.startsWith('(') && s.endsWith(')')));
      if (name === '+not-found') {
        routes.push({ route: '/does-not-exist-audit', source: relPath });
        continue;
      }
      const key = segments.join('/');
      segments = segments.map((s) =>
        s.startsWith('[') ? SAMPLE_PARAMS[key] ?? 'sample' : s,
      );
      routes.push({ route: '/' + segments.join('/'), source: relPath });
    }
  };
  walk(appDir, '');
  // Onboarding + root first (pre-login), then the rest alphabetically.
  const rank = (r) =>
    r.route === '/' ? 0 : r.route.startsWith('/onboarding') ? 1 : 2;
  return routes.sort((a, b) => rank(a) - rank(b) || a.route.localeCompare(b.route));
}

/* ---------------------------------------------------------------- server */
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.map': 'application/json',
};

function serve(dir) {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      try {
        const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        let file = path.join(dir, urlPath);
        if (!existsSync(file) || statSync(file).isDirectory()) {
          const asHtml = `${file}.html`;
          file = existsSync(asHtml) ? asHtml : path.join(dir, 'index.html');
        }
        const body = await readFile(file);
        res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
        res.end(body);
      } catch {
        res.writeHead(404).end('not found');
      }
    });
    server.listen(0, '127.0.0.1', () =>
      resolve({ server, base: `http://127.0.0.1:${server.address().port}` }),
    );
  });
}

/* ------------------------------------------------------- in-page auditing */
// Runs inside the page; must be self-contained. Returns issue objects.
function auditPage() {
  const issues = [];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const label = (el) => {
    const t = (el.getAttribute('aria-label') || el.innerText || el.textContent || '')
      .trim().replace(/\s+/g, ' ').slice(0, 60);
    return t ? `${el.tagName.toLowerCase()} "${t}"` : el.tagName.toLowerCase();
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' &&
      s.display !== 'none' && Number(s.opacity) > 0.05;
  };
  const inHScroll = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if ((s.overflowX === 'auto' || s.overflowX === 'scroll') &&
          p.scrollWidth > p.clientWidth + 4) return true;
    }
    return false;
  };
  const all = [...document.querySelectorAll('body *')].filter(visible);

  // Empty screen.
  const bodyText = (document.body.innerText || '').trim();
  if (bodyText.length < 20 || all.length < 5) {
    issues.push({ type: 'empty-screen', severity: 'error',
      detail: `body text ${bodyText.length} chars, ${all.length} visible elements` });
  }
  if (/Unmatched Route/i.test(bodyText)) {
    issues.push({ type: 'unmatched-route', severity: 'error', detail: 'Expo Router unmatched route screen' });
  }

  // Horizontal overflow (document level).
  const docW = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  if (docW > vw + 1) {
    issues.push({ type: 'horizontal-overflow', severity: 'error',
      detail: `document scrollWidth ${docW} > viewport ${vw}` });
  }

  // Elements clipped by the viewport horizontally (not in an h-scroll rail).
  const clipped = [];
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;
    // Fully offscreen horizontally (off-canvas panels) and SVG internals
    // (decorative aurora/orb geometry) are not clipping defects.
    if (r.right <= 0 || r.left >= vw) continue;
    if (el.namespaceURI && el.namespaceURI.includes('svg')) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    // Decorative layers: pointer-events none, or no text/interactive/img
    // content (aurora bands, gradient washes bleeding offscreen by design).
    if (getComputedStyle(el).pointerEvents === 'none') continue;
    if (!(el.textContent || '').trim() &&
        !el.querySelector('button, a, input, img, [role="button"]')) continue;
    if ((r.right > vw + 2 || r.left < -2) && r.width <= vw + 40 && !inHScroll(el)) {
      // Skip full-bleed decorative layers wider than the screen by design.
      if (r.width > vw && r.left <= 0 && r.right >= vw) continue;
      clipped.push(`${label(el)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
      if (clipped.length >= 8) break;
    }
  }
  if (clipped.length) {
    issues.push({ type: 'viewport-clipped', severity: 'error',
      detail: clipped.join('; '), count: clipped.length });
  }

  // Interactive elements: touch targets + overlap.
  const interactive = all.filter((el) =>
    el.matches('button, a, input, textarea, select, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"]'));
  const small = [];
  for (const el of interactive) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;
    if (r.width < 44 || r.height < 44) {
      small.push(`${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
  }
  if (small.length) {
    issues.push({ type: 'touch-target', severity: 'warn',
      detail: `${small.length} target(s) < 44pt: ${small.slice(0, 8).join('; ')}`,
      count: small.length });
  }
  // Accessibility name: every interactive element needs an aria-label or
  // visible text (icon-only buttons are the usual offenders). Screen-reader
  // users and Maestro text selectors both depend on this.
  const unnamed = [];
  for (const el of interactive) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    const name = (el.getAttribute('aria-label') ||
      el.getAttribute('aria-labelledby') ||
      el.getAttribute('placeholder') ||
      el.getAttribute('title') ||
      el.innerText || el.textContent || '').trim();
    if (!name) {
      const tid = el.getAttribute('data-testid');
      unnamed.push(tid ? `${el.tagName.toLowerCase()}[data-testid="${tid}"]` : el.tagName.toLowerCase());
    }
  }
  if (unnamed.length) {
    issues.push({ type: 'a11y-label', severity: 'warn',
      detail: `${unnamed.length} interactive element(s) with no accessible name: ${unnamed.slice(0, 8).join('; ')}`,
      count: unnamed.length });
  }
  const overlaps = [];
  const chromeOverlaps = [];
  // Bottom chrome (floating tab bar / docked composer): scroll content
  // passing underneath is expected; report as warn, not error.
  const chromeEls = all.filter((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return (s.position === 'fixed' || s.position === 'absolute') &&
      r.width > vw * 0.7 && r.height >= 44 && r.height <= 180 &&
      r.bottom >= vh - 48 && r.top > vh * 0.55;
  });
  const inChrome = (el) => chromeEls.some((c) => c === el || c.contains(el));
  const onScreen = interactive.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < vh;
  });
  for (let i = 0; i < onScreen.length && overlaps.length < 6; i++) {
    for (let j = i + 1; j < onScreen.length; j++) {
      const a = onScreen[i], b = onScreen[j];
      if (a.contains(b) || b.contains(a)) continue;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ix > 4 && iy > 4) {
        const smaller = Math.min(ra.width * ra.height, rb.width * rb.height);
        if (ix * iy > smaller * 0.25) {
          const entry = `${label(a)} overlaps ${label(b)} (${Math.round(ix)}x${Math.round(iy)})`;
          if (inChrome(a) !== inChrome(b)) chromeOverlaps.push(entry);
          else overlaps.push(entry);
          if (overlaps.length >= 6) break;
        }
      }
    }
  }
  if (overlaps.length) {
    issues.push({ type: 'interactive-overlap', severity: 'error',
      detail: overlaps.join('; '), count: overlaps.length });
  }
  if (chromeOverlaps.length) {
    issues.push({ type: 'overlap-under-chrome', severity: 'warn',
      detail: chromeOverlaps.slice(0, 6).join('; '), count: chromeOverlaps.length });
  }

  // Text truncation / clipping.
  const trunc = [];
  for (const el of all) {
    if (el.children.length > 0) continue;
    const text = (el.textContent || '').trim();
    if (text.length < 2) continue;
    const s = getComputedStyle(el);
    const clippedX = el.scrollWidth > el.clientWidth + 2 && s.overflowX === 'hidden';
    const clippedY = el.scrollHeight > el.clientHeight + 2 && s.overflowY === 'hidden';
    if (clippedX || clippedY) {
      trunc.push(`${label(el)} scroll ${el.scrollWidth}x${el.scrollHeight} vs client ${el.clientWidth}x${el.clientHeight}`);
      if (trunc.length >= 8) break;
    }
  }
  if (trunc.length) {
    issues.push({ type: 'text-clipping', severity: 'warn',
      detail: trunc.join('; '), count: trunc.length });
  }

  // Pill / chip spacing: rounded interactive pills grouped by parent + row.
  const pills = interactive.filter((el) => {
    const r = el.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    return r.height >= 26 && r.height <= 58 && radius >= r.height / 2 - 2 &&
      r.bottom > 0 && r.top < vh && !inHScroll(el);
  });
  const byParent = new Map();
  for (const el of pills) {
    const key = el.parentElement;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(el);
  }
  const pillIssues = [];
  // RN-web often wraps each chip, so also check pills grouped globally by row.
  const groups = [...byParent.values()];
  if (pills.length >= 3) groups.push(pills);
  for (const group of groups) {
    if (group.length < 3) continue;
    const rows = [];
    for (const el of group) {
      const r = el.getBoundingClientRect();
      const row = rows.find((row) => Math.abs(row.y - r.top) < 6);
      if (row) row.items.push(r); else rows.push({ y: r.top, items: [r] });
    }
    for (const row of rows) {
      if (row.items.length < 3) continue;
      const sorted = row.items.sort((a, b) => a.left - b.left);
      const gaps = [];
      for (let i = 1; i < sorted.length; i++) gaps.push(sorted[i].left - sorted[i - 1].right);
      const spread = Math.max(...gaps) - Math.min(...gaps);
      if (spread > 4) {
        pillIssues.push(`row y=${Math.round(row.y)} gaps ${gaps.map((g) => Math.round(g)).join('/')}px`);
      }
      const heights = sorted.map((r) => Math.round(r.height));
      if (Math.max(...heights) - Math.min(...heights) > 2) {
        pillIssues.push(`row y=${Math.round(row.y)} pill heights ${heights.join('/')}px`);
      }
    }
    if (rows.length >= 3) {
      const ys = rows.map((r) => r.y).sort((a, b) => a - b);
      const rowGaps = ys.slice(1).map((y, i) => y - ys[i]);
      // Only judge pitch for rows in one cluster, not distant sections.
      if (Math.max(...rowGaps) < 120 &&
          Math.max(...rowGaps) - Math.min(...rowGaps) > 4) {
        pillIssues.push(`pill row pitch ${rowGaps.map((g) => Math.round(g)).join('/')}px`);
      }
    }
  }
  const uniquePillIssues = [...new Set(pillIssues)];
  if (uniquePillIssues.length) {
    issues.push({ type: 'pill-spacing', severity: 'warn',
      detail: uniquePillIssues.slice(0, 6).join('; '), count: uniquePillIssues.length });
  }

  // Broken images.
  const broken = [...document.querySelectorAll('img')]
    .filter((img) => img.complete && img.naturalWidth === 0)
    .map((img) => (img.currentSrc || img.src || '').slice(-80));
  if (broken.length) {
    issues.push({ type: 'broken-image', severity: 'error',
      detail: broken.slice(0, 6).join('; '), count: broken.length });
  }

  return { issues, bodyTextLength: bodyText.length, interactiveCount: interactive.length };
}

// After scrolling to the bottom: is content trapped under tab bar / composer?
function auditUnderChrome() {
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const label = (el) => {
    const t = (el.getAttribute('aria-label') || el.innerText || el.textContent || '')
      .trim().replace(/\s+/g, ' ').slice(0, 50);
    return t ? `${el.tagName.toLowerCase()} "${t}"` : el.tagName.toLowerCase();
  };
  // Chrome = fixed/sticky-ish bars pinned to the bottom, or a bottom composer.
  const chrome = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return (s.position === 'fixed' || s.position === 'absolute') &&
      r.width > vw * 0.7 && r.height >= 44 && r.height <= 180 &&
      r.bottom >= vh - 4 && r.bottom <= vh + 4 && r.top > vh * 0.55;
  });
  if (!chrome.length) return [];
  const chromeTop = Math.min(...chrome.map((el) => el.getBoundingClientRect().top));
  const trapped = [];
  const candidates = [...document.querySelectorAll(
    'button, a, input, textarea, [role="button"]')];
  for (const el of candidates) {
    if (chrome.some((c) => c.contains(el) || c === el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // Interactive element intersecting the chrome zone at max scroll.
    if (r.bottom > chromeTop + 4 && r.top < vh && r.top >= chromeTop - r.height) {
      trapped.push(`${label(el)} [${Math.round(r.top)}..${Math.round(r.bottom)}] under chrome top ${Math.round(chromeTop)}`);
      if (trapped.length >= 6) break;
    }
  }
  return trapped.length
    ? [{ type: 'under-tabbar-composer', severity: 'warn',
         detail: trapped.join('; '), count: trapped.length }]
    : [];
}

/* ------------------------------------------------------------------- main */
async function main() {
  let base = baseArg;
  let server = null;
  if (!base) {
    if (!existsSync(path.join(exportDir, 'index.html'))) {
      console.error(`No web export at ${exportDir}. Export first:\n` +
        `  cd apps/mobile && npx expo export --platform web --output-dir ${exportDir}`);
      process.exit(2);
    }
    ({ server, base } = await serve(exportDir));
  }
  const routes = enumerateRoutes().filter(
    (r) => !onlyRoutes || onlyRoutes.includes(r.route));
  await mkdir(path.join(outDir, 'screenshots'), { recursive: true });

  const executablePath = path.join(
    process.env.HOME,
    '.cache/ms-playwright/chromium_headless_shell-1169/chrome-linux/headless_shell');
  const browser = await chromium.launch(
    existsSync(executablePath) ? { executablePath } : {});
  const results = [];

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    let consoleErrors = [];
    let pageErrors = [];
    let failedRequests = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 300));
    });
    page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 300)));
    page.on('requestfailed', (req) =>
      failedRequests.push(`${req.url().slice(-90)} ${req.failure()?.errorText ?? ''}`));

    let loggedIn = false;
    for (const { route, source } of routes) {
      // Log in via the Google mock once onboarding routes are done.
      if (!loggedIn && !route.startsWith('/onboarding') && route !== '/') {
        try {
          await page.goto(`${base}/onboarding/login`, { waitUntil: 'networkidle', timeout: 30000 });
          await page.waitForTimeout(1200);
          await page.getByText('Google').first().click({ timeout: 5000 });
          await page.waitForTimeout(2000);
          loggedIn = true;
        } catch (e) {
          console.error(`login failed (${vp.name}): ${e.message}`);
          loggedIn = true; // continue; routes will report what they show
        }
      }
      consoleErrors = []; pageErrors = []; failedRequests = [];
      const started = Date.now();
      let navError = null;
      try {
        await page.goto(`${base}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
      } catch (e) {
        navError = e.message.slice(0, 200);
      }
      await page.waitForTimeout(1100);
      const finalUrl = page.url().replace(base, '');
      let audit = { issues: [], bodyTextLength: 0, interactiveCount: 0 };
      try {
        audit = await page.evaluate(auditPage);
        // Scroll to bottom (window + RN-web scroll containers), then re-check chrome.
        await page.evaluate(() => {
          window.scrollTo(0, document.body.scrollHeight);
          for (const el of document.querySelectorAll('body *')) {
            if (el.scrollHeight > el.clientHeight + 40) el.scrollTop = el.scrollHeight;
          }
        });
        await page.waitForTimeout(500);
        audit.issues.push(...await page.evaluate(auditUnderChrome));
        await page.evaluate(() => window.scrollTo(0, 0));
      } catch (e) {
        audit.issues.push({ type: 'audit-crash', severity: 'error', detail: e.message.slice(0, 200) });
      }
      if (navError) audit.issues.push({ type: 'navigation', severity: 'warn', detail: navError });
      for (const e of [...new Set(pageErrors)]) {
        audit.issues.push({ type: 'page-error', severity: 'error', detail: e });
      }
      for (const e of [...new Set(consoleErrors)].slice(0, 5)) {
        audit.issues.push({ type: 'console-error', severity: 'error', detail: e });
      }
      const assetFails = [...new Set(failedRequests)]
        .filter((u) => !/favicon/.test(u)).slice(0, 5);
      for (const u of assetFails) {
        audit.issues.push({ type: 'request-failed', severity: 'warn', detail: u });
      }

      let screenshot = null;
      if (screenshots) {
        screenshot = `${vp.name}${route.replace(/\//g, '_') || '_root'}.png`;
        await page.screenshot({ path: path.join(outDir, 'screenshots', screenshot) })
          .catch(() => { screenshot = null; });
      }
      const errors = audit.issues.filter((i) => i.severity === 'error').length;
      const warns = audit.issues.filter((i) => i.severity === 'warn').length;
      results.push({
        route, source, viewport: vp.name, finalUrl,
        redirected: finalUrl !== route && !finalUrl.startsWith(route + '?'),
        status: errors ? 'fail' : warns ? 'warn' : 'pass',
        errors, warns, issues: audit.issues,
        bodyTextLength: audit.bodyTextLength,
        interactiveCount: audit.interactiveCount,
        screenshot, ms: Date.now() - started,
      });
      console.log(`${vp.name} ${route} -> ${finalUrl} ` +
        `${errors ? 'FAIL' : warns ? 'WARN' : 'PASS'} (${errors}e/${warns}w)`);
    }
    await context.close();
  }
  await browser.close();
  server?.close();

  /* -------------------------------------------------------------- report */
  const byType = {};
  for (const r of results) for (const i of r.issues) {
    byType[i.type] = byType[i.type] ?? { error: 0, warn: 0, routes: new Set() };
    byType[i.type][i.severity]++;
    byType[i.type].routes.add(r.route);
  }
  const summary = {
    generatedAt: new Date().toISOString(),
    exportDir: baseArg ? null : exportDir,
    base,
    viewports: viewports.map((v) => v.name),
    routeCount: routes.length,
    checks: results.length,
    pass: results.filter((r) => r.status === 'pass').length,
    warn: results.filter((r) => r.status === 'warn').length,
    fail: results.filter((r) => r.status === 'fail').length,
    issuesByType: Object.fromEntries(Object.entries(byType)
      .sort((a, b) => (b[1].error + b[1].warn) - (a[1].error + a[1].warn))
      .map(([k, v]) => [k, { error: v.error, warn: v.warn, routes: [...v.routes] }])),
  };
  await writeFile(path.join(outDir, 'report.json'),
    JSON.stringify({ summary, results }, null, 2));

  const esc = (s) => String(s).replace(/\|/g, '\\|');
  const lines = [
    '# iSangha UI/UX audit',
    '',
    `Generated ${summary.generatedAt} · ${summary.routeCount} routes × ` +
      `${summary.viewports.join(', ')} = ${summary.checks} checks · ` +
      `**${summary.pass} pass / ${summary.warn} warn / ${summary.fail} fail**`,
    '',
    '## Issues by type',
    '',
    '| Type | Errors | Warns | Routes affected |',
    '|---|---:|---:|---|',
    ...Object.entries(summary.issuesByType).map(([type, v]) =>
      `| ${type} | ${v.error} | ${v.warn} | ${v.routes.length} |`),
    '',
    '## Per-route results',
    '',
    '| Route | Viewport | Status | Issues |',
    '|---|---|---|---|',
    ...results.map((r) =>
      `| ${r.route}${r.redirected ? ` → ${r.finalUrl}` : ''} | ${r.viewport} | ${r.status.toUpperCase()} | ` +
      `${r.issues.map((i) => `${i.type}`).join(', ') || '—'} |`),
    '',
    '## Issue detail',
    '',
    ...results.filter((r) => r.issues.length).flatMap((r) => [
      `### ${r.route} (${r.viewport}) — ${r.status.toUpperCase()}` +
        (r.screenshot ? ` · screenshots/${r.screenshot}` : ''),
      '',
      ...r.issues.map((i) => `- **${i.severity} ${i.type}**: ${esc(i.detail)}`),
      '',
    ]),
  ];
  await writeFile(path.join(outDir, 'report.md'), lines.join('\n'));
  console.log(`\n${summary.checks} checks: ${summary.pass} pass, ` +
    `${summary.warn} warn, ${summary.fail} fail`);
  console.log(`Report: ${path.join(outDir, 'report.md')}`);
  if (summary.fail && !noFail) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(2); });
