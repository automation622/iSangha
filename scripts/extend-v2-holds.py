#!/usr/bin/env python3
"""Stitch the framed beat clips into the final walkthrough.

Each beat may hold its closing frame a little longer so the cut lands near the
target length, but no still stretch (trailing stillness + hold) may exceed
MAX_STATIC. Holds clone the last frame as-is: no zoom, so nothing near the
frame edge (SOS, headers) is ever cropped.

Usage: python3 scripts/extend-v2-holds.py [OUT] [TARGET_SECONDS]
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

WORK = Path('/tmp/v2-walk-v2')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/opt/cursor/artifacts/isangha-v2-walkthrough-v2.mp4'
TARGET = float(sys.argv[2]) if len(sys.argv) > 2 else 120.0
BEATS_JSON = '/opt/cursor/artifacts/isangha-v2-walkthrough-v2-beats.json'
XFADE = 0.18
FPS = 25
MAX_STATIC = 3.5
# Beat length ceilings from review (seconds, including any hold).
CAPS = {'call': 3.8, 'support': 3.8, 'dark': 3.4, 'end': 3.0, 'coach': 10.2}
# Holds that would leave the wrong screen under a caption (SOS ends on Rooms).
MAX_HOLD = {'sos': 0.3}


def probe_duration(p: Path) -> float:
    return float(subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
        text=True).strip())


def trailing_still(p: Path, dur: float) -> float:
    """Seconds at the end of the clip with no visible change."""
    w, h = 100, 252
    raw = subprocess.check_output(
        ['ffmpeg', '-v', 'error', '-sseof', f'-{min(dur, 6.0):.2f}', '-i', str(p),
         '-vf', f'format=gray,scale={w}:{h}', '-f', 'rawvideo', '-'])
    n = len(raw) // (w * h)
    if n < 2:
        return 0.0
    f = np.frombuffer(raw, dtype=np.uint8)[: n * w * h].reshape(n, h, w).astype(np.int16)
    diffs = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    still = 0
    for d in diffs[::-1]:
        if d >= 0.5:
            break
        still += 1
    return still / FPS


def main() -> None:
    timeline = json.loads((WORK / 'timeline.json').read_text())
    clips = sorted(WORK.glob('framed-[0-9][0-9].mp4'))
    if len(clips) != len(timeline):
        sys.exit(f'{len(clips)} clips for {len(timeline)} beats')

    durs = [probe_duration(c) for c in clips]
    stills = [trailing_still(c, d) for c, d in zip(clips, durs)]
    allowed = []
    for b, d, s in zip(timeline, durs, stills):
        a = max(0.0, MAX_STATIC - s)
        a = min(a, max(0.0, CAPS.get(b['id'], 1e9) - d), MAX_HOLD.get(b['id'], 1e9))
        allowed.append(a)

    base = sum(durs) - XFADE * (len(durs) - 1)
    need = max(0.0, TARGET - base)
    room = sum(allowed)
    scale = 1.0 if room <= need or room == 0 else need / room
    holds = [a * scale for a in allowed]

    final_clips = []
    for i, (c, hold) in enumerate(zip(clips, holds)):
        if hold < 1 / FPS:
            final_clips.append(c)
            continue
        out = WORK / f'held-{i + 1:02d}.mp4'
        subprocess.check_call(
            ['ffmpeg', '-y', '-i', str(c), '-vf', f'tpad=stop_mode=clone:stop_duration={hold:.3f}',
             '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-an', str(out)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        final_clips.append(out)

    fdurs = [probe_duration(c) for c in final_clips]
    inputs = []
    for c in final_clips:
        inputs += ['-i', str(c)]
    chain, prev, offset = [], '[0:v]', 0.0
    for i in range(1, len(final_clips)):
        offset += max(0.15, fdurs[i - 1] - XFADE)
        label = '[vout]' if i == len(final_clips) - 1 else f'[v{i}]'
        chain.append(f'{prev}[{i}:v]xfade=transition=fade:duration={XFADE}:offset={offset:.3f}{label}')
        prev = label
    subprocess.check_call(
        ['ffmpeg', '-y', *inputs, '-filter_complex', ';'.join(chain), '-map', '[vout]',
         '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    report, acc = [], 0.0
    for i, (b, d, s, hold) in enumerate(zip(timeline, fdurs, stills, holds)):
        report.append({
            'id': b['id'], 'caption': b.get('caption', ''),
            'startSec': round(acc, 1), 'durationSec': round(d, 1),
            'holdSec': round(hold, 2), 'trailingStillSec': round(s, 2),
        })
        acc += max(0.15, d - (XFADE if i < len(fdurs) - 1 else 0))
    Path(BEATS_JSON).write_text(json.dumps(report, indent=2))
    print(json.dumps({'durationSec': round(probe_duration(Path(OUT)), 2), 'beats': report}, indent=2))


if __name__ == '__main__':
    main()
