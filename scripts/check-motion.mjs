#!/usr/bin/env node
/**
 * Motion guardrails (Phase 0) — companion to scripts/check-contrast.mjs.
 *
 * Hard errors (always fail):
 *   - hardcoded spring physics: `damping: <n>` / `stiffness: <n>` outside the
 *     canonical token files. Springs come from design/design-tokens.json via
 *     @isangha/ui `spring` / apps/mobile/lib/motion.ts, never inline numbers.
 *   - `Easing` imported from 'react-native' (that Easing is not a Reanimated
 *     worklet — the historical crash). Exception: navigation transitionSpec,
 *     which genuinely wants the RN easing fn; annotate that import line with
 *     `motion-lint-allow: rn-easing <reason>`.
 *   - `Easing.linear` on a transform/timing that is not a loop phase driver
 *     (linear is only legitimate inside withRepeat phase loops).
 *   - `withRepeat` in a file with no `cancelAnimation` (loop leak).
 *
 * Ratchet rules (fail only when worse than scripts/motion-baseline.json):
 *   - hardcoded animation durations (`duration: <n>`, `.duration(<n>)`).
 *     Toast display durations are not motion and are excluded.
 *   - raw `<Pressable>` JSX bypassing PressableScale (press scale + haptic).
 *   Legacy sites are counted per file in the baseline; new sites or growth in
 *   a file fail. Fixing sites lowers the count — rerun with --write-baseline
 *   to lock the improvement in. `--strict` fails on any ratchet violation
 *   (the Phase 1+ end state: zero).
 *
 * Usage:
 *   node scripts/check-motion.mjs                  # check vs baseline
 *   node scripts/check-motion.mjs --strict         # zero-tolerance
 *   node scripts/check-motion.mjs --write-baseline # regenerate baseline
 *   node scripts/check-motion.mjs --json           # machine-readable summary
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const baselinePath = join(root, 'scripts', 'motion-baseline.json');
const args = new Set(process.argv.slice(2));
const STRICT = args.has('--strict');
const WRITE_BASELINE = args.has('--write-baseline');
const JSON_OUT = args.has('--json');

const SCAN_DIRS = ['apps/mobile', 'packages/ui/src'];
/** Canonical motion definition files — numbers live here by design. */
const CANONICAL = new Set([
  'packages/ui/src/theme/tokens.ts',
  'packages/ui/src/theme/motion.ts',
  'apps/mobile/lib/motion.ts',
]);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = SCAN_DIRS.flatMap((d) => walk(join(root, d))).sort();

const hardErrors = [];
/** @type {Record<string, Record<string, number>>} rule -> file -> count */
const ratchet = { 'hardcoded-duration': {}, 'raw-pressable': {} };
const stats = {
  files: files.length,
  withSpring: 0,
  withTiming: 0,
  entering: 0,
  exiting: 0,
  layout: 0,
  gestureDetectorFiles: 0,
  withRepeat: 0,
  cancelAnimation: 0,
};

function bump(rule, file) {
  ratchet[rule][file] = (ratchet[rule][file] ?? 0) + 1;
}

for (const full of files) {
  const file = relative(root, full);
  const text = readFileSync(full, 'utf8');
  const lines = text.split('\n');
  const canonical = CANONICAL.has(file);

  stats.withSpring += (text.match(/\bwithSpring\s*\(/g) ?? []).length;
  stats.withTiming += (text.match(/\bwithTiming\s*\(/g) ?? []).length;
  stats.entering += (text.match(/\bentering\s*=/g) ?? []).length;
  stats.exiting += (text.match(/\bexiting\s*=/g) ?? []).length;
  stats.layout += (text.match(/\blayout\s*=/g) ?? []).length;
  if (/\bGestureDetector\b/.test(text)) stats.gestureDetectorFiles += 1;
  const repeats = (text.match(/\bwithRepeat\s*\(/g) ?? []).length;
  const cancels = (text.match(/\bcancelAnimation\s*\(/g) ?? []).length;
  stats.withRepeat += repeats;
  stats.cancelAnimation += cancels;
  if (repeats > 0 && cancels === 0) {
    hardErrors.push(`${file}: withRepeat x${repeats} but no cancelAnimation in file (loop leak)`);
  }

  lines.forEach((line, i) => {
    const at = `${file}:${i + 1}`;
    const allowed = line.includes('motion-lint-allow');

    if (!canonical && /\b(damping|stiffness)\s*:\s*\d/.test(line)) {
      hardErrors.push(`${at}: hardcoded spring physics — use spring.* tokens: ${line.trim()}`);
    }

    if (
      /\bEasing\b/.test(line) &&
      /from\s*['"]react-native['"]/.test(line) &&
      !line.includes('motion-lint-allow: rn-easing') &&
      !(lines[i - 1] ?? '').includes('motion-lint-allow: rn-easing')
    ) {
      hardErrors.push(
        `${at}: Easing imported from react-native (not a worklet). Import from react-native-reanimated, or annotate motion-lint-allow: rn-easing <reason> for navigation transitionSpec.`,
      );
    }

    if (/Easing\.linear/.test(line) && !canonical && !allowed) {
      const context = lines.slice(Math.max(0, i - 4), i + 1).join('\n');
      if (!/withRepeat/.test(context)) {
        hardErrors.push(`${at}: Easing.linear outside a withRepeat loop phase driver: ${line.trim()}`);
      }
    }

    if (canonical) return;

    // Ratchet: hardcoded animation durations. Toast display time is not
    // motion — a `duration:` within a few lines after `toast.show(` is copy
    // timing, not animation, and is excluded.
    const durationMatch = line.match(/\bduration\s*:\s*\d/) ?? line.match(/\.duration\(\s*\d/);
    if (durationMatch) {
      const context = lines.slice(Math.max(0, i - 6), i + 1).join('\n');
      const isToast = /toast\.show\(/.test(context) && !/withTiming/.test(context);
      if (!isToast) bump('hardcoded-duration', file);
    }

    // Ratchet: raw Pressable JSX (not PressableScale / PressableProps).
    if (/<Pressable(?=[\s>]|$)/.test(line)) bump('raw-pressable', file);
  });
}

const springShare =
  stats.withSpring + stats.withTiming === 0
    ? 0
    : stats.withSpring / (stats.withSpring + stats.withTiming);

if (WRITE_BASELINE) {
  const baseline = {
    generated: new Date().toISOString().slice(0, 10),
    note: 'Per-file legacy counts. check-motion fails if any count grows or a new file appears. Lower is better; regenerate after fixing sites.',
    ratchet,
  };
  writeFileSync(baselinePath, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`Wrote ${relative(root, baselinePath)}`);
}

let baseline = null;
if (existsSync(baselinePath)) {
  baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
}

const ratchetErrors = [];
const improvements = [];
for (const [rule, perFile] of Object.entries(ratchet)) {
  const basePerFile = baseline?.ratchet?.[rule] ?? {};
  for (const [file, count] of Object.entries(perFile)) {
    const base = basePerFile[file] ?? 0;
    if (STRICT && count > 0) {
      ratchetErrors.push(`${rule}: ${file} x${count} (strict: must be 0)`);
    } else if (!baseline) {
      ratchetErrors.push(`${rule}: ${file} x${count} (no baseline — run --write-baseline)`);
    } else if (count > base) {
      ratchetErrors.push(`${rule}: ${file} grew ${base} -> ${count} (new legacy; use tokens / PressableScale)`);
    } else if (count < base) {
      improvements.push(`${rule}: ${file} ${base} -> ${count}`);
    }
  }
  for (const [file, base] of Object.entries(basePerFile)) {
    if (!(file in perFile) && base > 0) improvements.push(`${rule}: ${file} ${base} -> 0`);
  }
}

const totals = Object.fromEntries(
  Object.entries(ratchet).map(([rule, perFile]) => [
    rule,
    Object.values(perFile).reduce((a, b) => a + b, 0),
  ]),
);

if (JSON_OUT) {
  console.log(JSON.stringify({ stats, springShare, totals, hardErrors, ratchetErrors }, null, 2));
} else {
  console.log('Motion check — apps/mobile + packages/ui/src');
  console.log(
    `  files ${stats.files} · withSpring ${stats.withSpring} · withTiming ${stats.withTiming} · spring share ${(springShare * 100).toFixed(0)}% (target ≥60%)`,
  );
  console.log(
    `  entering ${stats.entering} · exiting ${stats.exiting} · layout ${stats.layout} · GestureDetector files ${stats.gestureDetectorFiles}`,
  );
  console.log(
    `  withRepeat ${stats.withRepeat} · cancelAnimation ${stats.cancelAnimation} · hardcoded durations ${totals['hardcoded-duration']} · raw Pressable ${totals['raw-pressable']}`,
  );
  for (const e of hardErrors) console.error(`FAIL ${e}`);
  for (const e of ratchetErrors) console.error(`FAIL ${e}`);
  for (const s of improvements) console.log(`  improved: ${s} (rerun --write-baseline to lock in)`);
}

if (hardErrors.length || ratchetErrors.length) {
  if (!JSON_OUT) {
    console.error(
      `\n${hardErrors.length + ratchetErrors.length} motion guardrail failure(s).`,
    );
  }
  process.exit(1);
}
if (!JSON_OUT) console.log('\nMotion guardrails pass (no regressions vs baseline).');
process.exit(0);
