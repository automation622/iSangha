#!/usr/bin/env node
/**
 * Static Expo web export for hosted/isangha-web (Grok Build publish target).
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mobileDir = path.join(root, 'apps/mobile');
const outDir = path.join(root, 'hosted/isangha-web');
const tmpDir = path.join(mobileDir, 'dist');
const keep = new Set(['package.json', 'README.md']);

execSync('pnpm exec expo export -p web', { cwd: mobileDir, stdio: 'inherit' });

if (!fs.existsSync(tmpDir)) {
  console.error('Missing apps/mobile/dist after expo export');
  process.exit(1);
}

for (const name of fs.readdirSync(outDir)) {
  if (keep.has(name)) continue;
  fs.rmSync(path.join(outDir, name), { recursive: true, force: true });
}

for (const name of fs.readdirSync(tmpDir)) {
  fs.cpSync(path.join(tmpDir, name), path.join(outDir, name), { recursive: true });
}

console.log(`Wrote static web bundle to ${outDir}`);