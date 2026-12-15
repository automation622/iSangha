/**
 * Re-cut framed clips from /tmp/v2-walk-v2/clip-raw-*.mp4 with smart empty trim
 * (drop softGoto flash in first 2s), then xfade to the walkthrough artifact.
 *
 *   node scripts/restitch-v2-smart-trim.mjs
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const WORK = '/tmp/v2-walk-v2';
const OUT = process.env.OUT ?? '/opt/cursor/artifacts/isangha-v2-walkthrough-v2.mp4';
const W = 402;
const H = 874;
const CAP_H = 140;
const SCALE = 2;
const XFADE = 0.18;

const beats = JSON.parse(fs.readFileSync(path.join(WORK, 'timeline.json'), 'utf8'));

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

const py = path.join(WORK, 'smart-trim.py');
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
  return (avg < 22 and var < 100) or (avg > 244 and var < 120)
step = 0.05
need = 6
times = [round(i*step, 2) for i in range(0, max(1, int(dur/step)))]
flags = [empty(t) for t in times]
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
  shutil.copyfile(inp, outp); print('no content', inp); raise SystemExit(0)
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
print(f'trim {inp}: early={early_end} {start:.2f}->{end:.2f} ({length:.2f}s)')
`,
);

const clipFiles = [];
for (let i = 0; i < beats.length; i++) {
  const raw = path.join(WORK, `clip-raw-${String(i + 1).padStart(2, '0')}.mp4`);
  if (!fs.existsSync(raw)) throw new Error(`missing ${raw}`);
  const clip = path.join(WORK, `clip-smart-${String(i + 1).padStart(2, '0')}.mp4`);
  execSync(`python3 "${py}" "${raw}" "${clip}"`, { stdio: 'inherit' });
  const framed = path.join(WORK, `framed-smart-${String(i + 1).padStart(2, '0')}.mp4`);
  const canvasH = H + CAP_H;
  let vf = `pad=${W}:${canvasH}:0:0:color=0x0A0F1E`;
  if (beats[i].caption) {
    const capFile = path.join(WORK, `cap-smart-${String(i + 1).padStart(2, '0')}.txt`);
    fs.writeFileSync(capFile, wrapCaption(beats[i].caption));
    vf += `,drawtext=textfile='${capFile}':fontcolor=0xE8EEF9:fontsize=13:x=(w-text_w)/2:y=${H + 24}:line_spacing=6`;
  }
  execSync(
    `ffmpeg -y -i "${clip}" -vf "${vf},scale=${W * SCALE}:${canvasH * SCALE}:flags=lanczos" -c:v libx264 -pix_fmt yuv420p -an "${framed}"`,
    { stdio: 'inherit' },
  );
  clipFiles.push(framed);
}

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
  filter += `${prev}[${i}:v]xfade=transition=fade:duration=${XFADE}:offset=${offset.toFixed(3)}${out};`;
  prev = out;
}
filter = filter.replace(/;$/, '');
execSync(
  `ffmpeg -y ${inputs} -filter_complex "${filter}" -map "[vout]" -c:v libx264 -pix_fmt yuv420p -movflags +faststart "${OUT}"`,
  { stdio: 'inherit' },
);

let acc = 0;
const report = beats.map((b, i) => {
  const start = acc;
  const d = durs[i];
  acc += Math.max(0.15, d - (i < clipFiles.length - 1 ? XFADE : 0));
  return {
    id: b.id,
    caption: b.caption,
    startSec: +start.toFixed(1),
    durationSec: +d.toFixed(1),
  };
});
fs.writeFileSync('/opt/cursor/artifacts/isangha-v2-walkthrough-v2-beats.json', JSON.stringify(report, null, 2));
const finalDur = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${OUT}"`).toString().trim();
console.log(JSON.stringify({ out: OUT, durationSec: +Number(finalDur).toFixed(2), beats: report }, null, 2));
