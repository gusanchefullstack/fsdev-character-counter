import { chromium } from 'playwright';

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });

const sizes = await page.evaluate(() => {
  const out = {};
  for (const sel of ['.page', '.main', '.composer__textarea', '.stats', '.stat', '.hero__title']) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out[sel] = {
      width: r.width.toFixed(1),
      height: r.height.toFixed(1),
      paddingLeft: cs.paddingLeft,
      paddingRight: cs.paddingRight,
      maxWidth: cs.maxWidth,
    };
  }
  return out;
});

console.log(JSON.stringify(sizes, null, 2));
await browser.close();
