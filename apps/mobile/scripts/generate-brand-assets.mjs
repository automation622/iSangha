// Regenerate icon/splash/adaptive/favicon from the vector lotus (LogoMark paths).
// Run: node scripts/generate-brand-assets.mjs   (sharp from workspace root)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let sharp;
try { sharp = require('sharp'); } catch { sharp = require('../../../node_modules/sharp'); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(root, 'assets');
mkdirSync(join(assets, 'brand'), { recursive: true });

const petals = (mono) => `
 <defs>
  <linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FB2FF"/><stop offset=".55" stop-color="#305DC7"/><stop offset="1" stop-color="#2DD4BF"/></linearGradient>
  <linearGradient id="l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9A7E6"/><stop offset="1" stop-color="#305DC7"/></linearGradient>
  <linearGradient id="r" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2DD4BF"/><stop offset="1" stop-color="#305DC7"/></linearGradient>
  <linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#305DC7"/><stop offset=".5" stop-color="#2DD4BF"/><stop offset="1" stop-color="#B9A7E6"/></linearGradient>
  <radialGradient id="bg" cx=".5" cy=".38" r=".85"><stop offset="0" stop-color="#16265C"/><stop offset=".55" stop-color="#0F1E4B"/><stop offset="1" stop-color="#070B16"/></radialGradient>
 </defs>
 ${mono ? '' : ''}
 <g>
  <path d="M50 12 C58 26 58 42 50 54 C42 42 42 26 50 12 Z" fill="${mono ? '#FFFFFF' : 'url(#c)'}"/>
  <path d="M28 24 C40 30 47 42 47 56 C34 52 27 40 28 24 Z" fill="${mono ? '#FFFFFF' : 'url(#l)'}" opacity=".92"/>
  <path d="M72 24 C60 30 53 42 53 56 C66 52 73 40 72 24 Z" fill="${mono ? '#FFFFFF' : 'url(#r)'}" opacity=".92"/>
  <path d="M12 44 C26 44 38 52 44 64 C30 64 18 57 12 44 Z" fill="${mono ? '#FFFFFF' : '#B9A7E6'}" opacity=".75"/>
  <path d="M88 44 C74 44 62 52 56 64 C70 64 82 57 88 44 Z" fill="${mono ? '#FFFFFF' : '#B9A7E6'}" opacity=".75"/>
  <path d="M22 70 C36 80 64 80 78 70 C70 86 30 86 22 70 Z" fill="${mono ? '#FFFFFF' : 'url(#b)'}" opacity=".95"/>
  <circle cx="50" cy="60" r="4.5" fill="${mono ? '#FFFFFF' : '#C9A227'}"/>
 </g>`;

const svg = ({ size = 1024, bg = true, scale = 0.72, mono = false, ring = false }) => {
  const inner = size * scale, off = (size - inner) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${bg ? `<rect width="${size}" height="${size}" fill="url(#bg)"/>` : ''}
  ${ring ? `<circle cx="${size/2}" cy="${size/2}" r="${size*0.36}" fill="none" stroke="#C9A227" stroke-opacity=".45" stroke-width="${size*0.006}"/><circle cx="${size/2}" cy="${size/2}" r="${size*0.42}" fill="none" stroke="#7FB2FF" stroke-opacity=".28" stroke-width="${size*0.004}"/>` : ''}
  <g transform="translate(${off} ${off}) scale(${inner/100})">${petals(mono)}</g></svg>`;
};

const jobs = [
  ['icon.png', svg({ size: 1024, scale: 0.74, ring: true })],
  ['splash-icon.png', svg({ size: 1024, bg: false, scale: 0.62, ring: true })],
  ['adaptive-icon.png', svg({ size: 1024, bg: false, scale: 0.58 })],
  ['android-icon-foreground.png', svg({ size: 512, bg: false, scale: 0.58 })],
  ['android-icon-background.png', svg({ size: 512, scale: 0 })],
  ['android-icon-monochrome.png', svg({ size: 432, bg: false, scale: 0.62, mono: true })],
  ['favicon.png', svg({ size: 64, scale: 0.82 })],
];
writeFileSync(join(assets, 'brand', 'lotus.svg'), svg({ size: 1024, scale: 0.74, ring: true }));
writeFileSync(join(assets, 'brand', 'lotus-transparent.svg'), svg({ size: 1024, bg: false, scale: 0.72 }));
for (const [name, content] of jobs) {
  await sharp(Buffer.from(content)).png().toFile(join(assets, name));
  console.log(name);
}
