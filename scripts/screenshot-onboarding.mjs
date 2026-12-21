import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFileSync, existsSync } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const root = process.argv[2] ?? join(__dirname, '../hosted/isangha-web');
const outDir = process.argv[3] ?? '/opt/cursor/artifacts/ui-polish-after';
const PORT = 4329;

function serve(dir) {
  const mime = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.css': 'text/css',
  };
  return createServer((req, res) => {
    let path = join(dir, (req.url || '/').split('?')[0]);
    if (path.endsWith('/')) path = join(path, 'index.html');
    if (!existsSync(path)) {
      path = join(dir, 'index.html');
    }
    const ext = extname(path);
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    res.end(readFileSync(path));
  });
}

const routes = [
  { name: 'splash', path: '/onboarding/splash', wait: 800 },
  { name: 'intro', path: '/onboarding/intro', wait: 1200 },
  { name: 'login', path: '/onboarding/login', wait: 800 },
  { name: 'signup', path: '/onboarding/signup', wait: 800 },
];

const server = serve(root);
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
const page = await context.newPage();

for (const route of routes) {
  await page.goto(`http://127.0.0.1:${PORT}${route.path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(route.wait);
  await page.screenshot({ path: join(outDir, `${route.name}-iphone12.png`), fullPage: false });
}

await browser.close();
server.close();
console.log('Wrote screenshots to', outDir);