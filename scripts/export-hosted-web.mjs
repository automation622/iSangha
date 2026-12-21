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
const keep = new Set(['package.json', 'README.md', 'vercel.json']);

const LIGHT_BG = '#F3F5FD';
const DARK_BG = '#0A0F1E';

const HTML_SHELL_PATCH = `
    <meta name="theme-color" content="${LIGHT_BG}" />
    <script>
      (function () {
        var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        var bg = dark ? '${DARK_BG}' : '${LIGHT_BG}';
        document.documentElement.style.backgroundColor = bg;
        document.body.style.backgroundColor = bg;
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', bg);
      })();
    </script>
    <style id="isg-bootstrap">
      :root { --isg-bg: ${LIGHT_BG}; --isg-accent: #3B6FD9; color-scheme: light dark; }
      html, body, #root { min-height: 100%; background: var(--isg-bg, ${LIGHT_BG}); }
      body { margin: 0; overscroll-behavior: none; }
    </style>
`;

function patchIndexHtml(htmlPath) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  if (!html.includes('isg-bootstrap')) {
    html = html.replace('<title>iSangha</title>', `<title>iSangha</title>${HTML_SHELL_PATCH}`);
  }
  const stamp = execSync('git rev-parse --short HEAD', { cwd: root, encoding: 'utf8' }).trim();
  html = html.replace(/<!-- isg-build:.+? -->/g, '');
  html = html.replace('</head>', `<!-- isg-build:${stamp} -->\n  </head>`);
  fs.writeFileSync(htmlPath, html);
}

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

const vercelPath = path.join(outDir, 'vercel.json');
const vercelConfig = {
  buildCommand: 'npm run build',
  outputDirectory: '.',
  framework: null,
  rewrites: [
    {
      source: '/((?!_expo/|assets/|deploy-stamp\\.json|favicon\\.ico).*)',
      destination: '/index.html',
    },
  ],
};
fs.writeFileSync(vercelPath, JSON.stringify(vercelConfig, null, 2) + '\n');

const stamp = execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8' }).trim();
fs.writeFileSync(
  path.join(outDir, 'deploy-stamp.json'),
  JSON.stringify({ commit: stamp, builtAt: new Date().toISOString() }, null, 2) + '\n',
);

patchIndexHtml(path.join(outDir, 'index.html'));

console.log(`Wrote static web bundle to ${outDir} (${stamp.slice(0, 7)})`);