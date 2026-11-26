import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ART = '/opt/cursor/artifacts';
const DESIGN = '/agent/repos/tmp-707844aa41ced8c7/design/screens';

const comparisons = [
  { app: 'rooms-light-v3.png', figma: 'figma-rooms-phone.png', label: 'Rooms' },
  { app: 'feeds-light-v3.png', figma: 'figma-feeds-final.png', label: 'Feeds' },
  { app: 'account-light-v3.png', figma: 'figma-account-final.png', label: 'Account' },
];

async function thumb(file, w = 260) {
  const p = fs.existsSync(path.join(ART, file)) ? path.join(ART, file) : path.join(DESIGN, file);
  if (!fs.existsSync(p)) {
    console.warn('missing', p);
    return null;
  }
  return sharp(p).resize(w).png().toBuffer();
}

async function row(label, appFile, figmaFile) {
  const app = await thumb(appFile);
  const fig = await thumb(figmaFile);
  if (!app || !fig) return null;
  const h = Math.max(
    (await sharp(app).metadata()).height,
    (await sharp(fig).metadata()).height,
  );
  const pad = 8;
  const labelH = 28;
  const rowW = 260 * 2 + pad * 3;
  const rowH = h + labelH + pad * 2;

  const canvas = sharp({
    create: {
      width: rowW,
      height: rowH,
      channels: 3,
      background: '#f0f2f6',
    },
  });

  const composites = [
    { input: await sharp({ create: { width: rowW, height: labelH, channels: 4, background: { r: 26, g: 43, b: 74, alpha: 1 } } }).png().toBuffer(), top: 0, left: 0 },
    { input: app, top: labelH + pad, left: pad },
    { input: fig, top: labelH + pad, left: pad * 2 + 260 },
  ];
  return { rowH, rowW, composites };
}

async function tabsGrid(theme) {
  const tabs = ['home', 'rooms', 'feeds', 'account'].map((t) => thumb(`${t}-${theme}-v3.png`, 320));
  const imgs = await Promise.all(tabs);
  const metas = await Promise.all(imgs.filter(Boolean).map((b) => sharp(b).metadata()));
  const h = Math.max(...metas.map((m) => m.height || 0));
  const w = 320 * 4 + 40;
  const canvas = sharp({
    create: { width: w, height: h + 40, channels: 3, background: theme === 'dark' ? '#0f172a' : '#eef2f8' },
  });
  const composites = imgs.map((buf, i) => (buf ? { input: buf, top: 20, left: 10 + i * (320 + 10) } : null)).filter(Boolean);
  await canvas.composite(composites).png().toFile(path.join(ART, `tabs-${theme}-v3-grid.png`));
}

async function main() {
  const rows = [];
  for (const c of comparisons) {
    rows.push(await row(c.label, c.app, c.figma));
  }
  const valid = rows.filter(Boolean);
  if (!valid.length) {
    console.warn('No comparison rows');
    return;
  }
  const totalH = valid.reduce((s, r) => s + r.rowH, 0);
  const rowW = valid[0].rowW;
  let y = 0;
  const parts = [sharp({ create: { width: rowW, height: totalH, channels: 3, background: '#eef2f8' } })];
  const composites = [];
  for (const r of valid) {
    for (const c of r.composites) {
      composites.push({ ...c, top: c.top + y });
    }
    y += r.rowH;
  }
  await sharp({ create: { width: rowW, height: totalH, channels: 3, background: '#eef2f8' } })
    .composite(composites)
    .png()
    .toFile(path.join(ART, 'figma-vs-app-v3-grid.png'));

  await tabsGrid('light');
  await tabsGrid('dark');
  console.log('Grids written');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});