/**
 * Frame-level QA for isangha-v2-walkthrough-v2.mp4
 *
 *   node scripts/verify-v2-walkthrough.mjs [video] [beats.json]
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const VID = process.argv[2] ?? '/opt/cursor/artifacts/isangha-v2-walkthrough-v2.mp4';
const BEATS =
  process.argv[3] ?? '/opt/cursor/artifacts/isangha-v2-walkthrough-v2-beats.json';
const OUT = '/opt/cursor/artifacts/v2-qa5';
fs.mkdirSync(OUT, { recursive: true });

const dur = Number(
  execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${VID}"`)
    .toString()
    .trim(),
);

function sampleMeanVar(t) {
  const raw = execSync(
    `ffmpeg -v error -ss ${t.toFixed(2)} -i "${VID}" -frames:v 1 -vf "crop=iw*0.9:ih*0.55:iw*0.05:ih*0.08,scale=60:80" -f rawvideo -pix_fmt rgb24 pipe:1`,
    { maxBuffer: 20 * 1024 * 1024 },
  );
  const means = [];
  for (let i = 0; i < raw.length; i += 3) {
    means.push((raw[i] + raw[i + 1] + raw[i + 2]) / 3);
  }
  const avg = means.reduce((a, b) => a + b, 0) / means.length;
  const var_ =
    means.reduce((a, b) => a + (b - avg) ** 2, 0) / Math.max(1, means.length - 1);
  return { avg, var_ };
}

const black = [];
const white = [];
for (let t = 0; t < dur; t += 0.25) {
  const { avg, var_ } = sampleMeanVar(t);
  if (avg < 28 && var_ < 120) black.push(+t.toFixed(2));
  if (avg > 248 && var_ < 80) white.push(+t.toFixed(2));
}

const beats = JSON.parse(fs.readFileSync(BEATS, 'utf8'));
const coach = beats.find((b) => b.id === 'coach');

// Extract mid-beat stills for human review
for (const b of beats) {
  const mid = b.startSec + Math.min(b.durationSec * 0.45, Math.max(0.4, b.durationSec - 0.3));
  const dest = path.join(OUT, `${b.id}.png`);
  execSync(
    `ffmpeg -y -ss ${mid.toFixed(2)} -i "${VID}" -frames:v 1 "${dest}"`,
    { stdio: 'pipe' },
  );
}

// Still-stretch heuristic: consecutive near-identical samples >3s
const stretch = [];
let runStart = null;
let prev = null;
for (let t = 0; t < dur; t += 0.5) {
  const raw = execSync(
    `ffmpeg -v error -ss ${t.toFixed(2)} -i "${VID}" -frames:v 1 -vf "scale=40:50" -f rawvideo -pix_fmt rgb24 pipe:1`,
    { maxBuffer: 10 * 1024 * 1024 },
  );
  const key = raw.slice(0, 600).toString('base64');
  if (prev !== null && key === prev) {
    if (runStart === null) runStart = t - 0.5;
  } else {
    if (runStart !== null && t - runStart >= 3.0) {
      stretch.push({ from: +runStart.toFixed(1), to: +t.toFixed(1), sec: +(t - runStart).toFixed(1) });
    }
    runStart = null;
  }
  prev = key;
}
if (runStart !== null && dur - runStart >= 3.0) {
  stretch.push({ from: +runStart.toFixed(1), to: +dur.toFixed(1), sec: +(dur - runStart).toFixed(1) });
}

const report = {
  video: VID,
  durationSec: +dur.toFixed(2),
  coachDurationSec: coach?.durationSec ?? null,
  blackFrames: black,
  whiteFrames: white,
  stillStretchesOver3s: stretch,
  beats,
  stillsDir: OUT,
  ok:
    black.length === 0 &&
    white.length === 0 &&
    stretch.length === 0 &&
    (coach?.durationSec ?? 99) <= 10.5 &&
    dur >= 115 &&
    dur <= 145,
};

fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 2);
