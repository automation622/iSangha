import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://127.0.0.1:43921/', { waitUntil: 'networkidle', timeout: 120000 });
await page.waitForTimeout(2000);
const colors = await page.evaluate(() => {
  const texts = [...document.querySelectorAll('div')].flatMap((el) => {
    const t = el.textContent?.trim();
    if (t === '4.2' || t === '340' || t === '3/7') {
      const cs = getComputedStyle(el);
      return [{ text: t, color: cs.color, tag: el.tagName }];
    }
    return [];
  });
  return texts;
});
console.log(JSON.stringify(colors, null, 2));
await browser.close();