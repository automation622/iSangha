#!/usr/bin/env node
/**
 * WCAG contrast check for design/design-tokens.json semantic light/dark pairs.
 * Normal text requires ≥4.5:1. Pairs labeled large/UI chrome require ≥3:1.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokensPath = join(root, 'design', 'design-tokens.json');
const tokens = JSON.parse(readFileSync(tokensPath, 'utf8'));

const NORMAL_MIN = 4.5;
const LARGE_MIN = 3.0;

/** @typedef {{ r: number, g: number, b: number, a: number }} Rgba */

/** @param {string} value @returns {Rgba} */
function parseColor(value) {
  const trimmed = String(value).trim();
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length !== 6) throw new Error(`Unsupported hex color: ${value}`);
    const n = parseInt(hex, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  const m = trimmed.match(/^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)$/i);
  if (!m) throw new Error(`Unsupported color: ${value}`);
  return {
    r: Number(m[1]),
    g: Number(m[2]),
    b: Number(m[3]),
    a: m[4] === undefined ? 1 : Number(m[4]),
  };
}

/** @param {number} c */
function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** @param {Rgba} color */
function relativeLuminance(color) {
  return (
    0.2126 * srgbToLinear(color.r) +
    0.7152 * srgbToLinear(color.g) +
    0.0722 * srgbToLinear(color.b)
  );
}

/** @param {Rgba} fg @param {Rgba} bg */
function alphaComposite(fg, bg) {
  const a = Math.min(1, Math.max(0, fg.a));
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

/** @param {Rgba} a @param {Rgba} b */
function contrastRatio(a, b) {
  const L1 = relativeLuminance(a);
  const L2 = relativeLuminance(b);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Resolve a token to an opaque color. Translucent tokens are composited over `bg`.
 * @param {Record<string, string>} scheme
 * @param {string} key
 * @param {Rgba} fallbackBg
 */
function resolveOpaque(scheme, key, fallbackBg) {
  if (!(key in scheme)) throw new Error(`Missing token "${key}"`);
  const parsed = parseColor(scheme[key]);
  if (parsed.a >= 0.999) return { ...parsed, a: 1 };
  return alphaComposite(parsed, fallbackBg);
}

/**
 * @typedef {{
 *   scheme: 'light' | 'dark',
 *   fg: string,
 *   bg: string,
 *   label?: 'normal' | 'large',
 *   note?: string,
 * }} Pair
 */

/** @type {Pair[]} */
const PAIRS = [
  // Body / UI text — WCAG AA normal text 4.5:1
  { scheme: 'light', fg: 'text', bg: 'bg' },
  { scheme: 'light', fg: 'textSecondary', bg: 'bg' },
  { scheme: 'light', fg: 'text', bg: 'bgElevated' },
  { scheme: 'light', fg: 'textSecondary', bg: 'bgElevated' },
  { scheme: 'light', fg: 'text', bg: 'glassFillStrong' },
  { scheme: 'light', fg: 'textSecondary', bg: 'glassFillStrong' },
  { scheme: 'light', fg: 'text', bg: 'glassSheetSolid' },
  { scheme: 'light', fg: 'textSecondary', bg: 'glassSheetSolid' },
  { scheme: 'light', fg: 'textOnAccent', bg: 'accent' },
  { scheme: 'light', fg: 'textInverse', bg: 'text', note: 'inverted chip' },
  { scheme: 'light', fg: 'liveText', bg: 'live' },

  { scheme: 'dark', fg: 'text', bg: 'bg' },
  { scheme: 'dark', fg: 'textSecondary', bg: 'bg' },
  { scheme: 'dark', fg: 'text', bg: 'bgElevated' },
  { scheme: 'dark', fg: 'textSecondary', bg: 'bgElevated' },
  { scheme: 'dark', fg: 'text', bg: 'glassFillStrong' },
  { scheme: 'dark', fg: 'textSecondary', bg: 'glassFillStrong' },
  { scheme: 'dark', fg: 'text', bg: 'glassSheetSolid' },
  { scheme: 'dark', fg: 'textSecondary', bg: 'glassSheetSolid' },
  { scheme: 'dark', fg: 'textOnAccent', bg: 'accent' },
  { scheme: 'dark', fg: 'textInverse', bg: 'text', note: 'inverted chip' },
  { scheme: 'dark', fg: 'liveText', bg: 'live' },

  // Dawn Glass / donation / state text
  ...['light','dark'].flatMap((scheme) => [
    { scheme, fg: 'textTertiary', bg: 'bg' },
    { scheme, fg: 'textAccent', bg: 'bg' },
    { scheme, fg: 'goldText', bg: 'bg' },
    { scheme, fg: 'donation', bg: 'bg' },
    { scheme, fg: 'onDonation', bg: 'donationSolid' },
    { scheme, fg: 'sos', bg: 'bg' },
    { scheme, fg: 'success', bg: 'bg' },
    { scheme, fg: 'warning', bg: 'bg' },
    { scheme, fg: 'danger', bg: 'bg' },
    { scheme, fg: 'onImage', bg: 'navy' },
    { scheme, fg: 'onImageSecondary', bg: 'navy' },
  ]),
  // UI chrome / non-text boundaries — 3:1 (WCAG 1.4.11)
  { scheme: 'light', fg: 'controlBorder', bg: 'bg', label: 'large' },
  { scheme: 'light', fg: 'controlBorder', bg: 'glassFillStrong', label: 'large' },
  { scheme: 'dark', fg: 'controlBorder', bg: 'bg', label: 'large' },
  { scheme: 'dark', fg: 'controlBorder', bg: 'glassFillStrong', label: 'large' },
];

const light = tokens.semantic?.light;
const dark = tokens.semantic?.dark;
if (!light || !dark) {
  console.error('Missing semantic.light / semantic.dark in design-tokens.json');
  process.exit(1);
}

const lightKeys = Object.keys(light).sort();
const darkKeys = Object.keys(dark).sort();
const missingInDark = lightKeys.filter((k) => !(k in dark));
const missingInLight = darkKeys.filter((k) => !(k in light));
if (missingInDark.length || missingInLight.length) {
  console.error('Semantic key mismatch between light and dark:');
  if (missingInDark.length) console.error('  missing in dark:', missingInDark.join(', '));
  if (missingInLight.length) console.error('  missing in light:', missingInLight.join(', '));
  process.exit(1);
}

/** @type {{ pair: string, ratio: number, min: number, ok: boolean, label: string }[]} */
const results = [];
let failed = 0;

for (const pair of PAIRS) {
  const scheme = pair.scheme === 'light' ? light : dark;
  const pageBg = parseColor(scheme.bg);
  const fgColor = resolveOpaque(scheme, pair.fg, pageBg);
  const bgColor = resolveOpaque(scheme, pair.bg, pageBg);
  const ratio = contrastRatio(fgColor, bgColor);
  const label = pair.label === 'large' ? 'large' : 'normal';
  const min = label === 'large' ? LARGE_MIN : NORMAL_MIN;
  const ok = ratio + 1e-9 >= min;
  if (!ok) failed += 1;
  results.push({
    pair: `${pair.scheme} ${pair.fg}/${pair.bg}${pair.note ? ` (${pair.note})` : ''}`,
    ratio,
    min,
    ok,
    label,
  });
}

const width = Math.max(...results.map((r) => r.pair.length));
console.log(`Contrast check — ${tokensPath}`);
console.log(`Semantic keys mirrored: ${lightKeys.length} (light === dark)`);
console.log('');
for (const r of results) {
  const status = r.ok ? 'PASS' : 'FAIL';
  const req = r.label === 'large' ? '≥3.0 large/UI' : '≥4.5 text';
  console.log(
    `${status.padEnd(4)} ${r.pair.padEnd(width)}  ${r.ratio.toFixed(2)}:1  (${req})`,
  );
}

console.log('');
if (failed > 0) {
  console.error(`${failed} pair(s) below threshold.`);
  process.exit(1);
}

console.log(`All ${results.length} pairs pass.`);
process.exit(0);
