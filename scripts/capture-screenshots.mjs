import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'screenshots');

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';

const SAMPLE_TEXT = `Design is the silent ambassador of your brand. Simplicity is key to effective communication, creating clarity in every interaction. A great design transforms complex ideas into elegant solutions, making them easy to understand. It blends aesthetics and functionality seamlessly.`;

const SCENARIOS = [
  {
    name: 'desktop-1440',
    viewport: { width: 1440, height: 900 },
    theme: 'dark',
    fill: true,
  },
  {
    name: 'mobile-375',
    viewport: { width: 375, height: 812 },
    theme: 'dark',
    fill: true,
  },
];

async function capture() {
  const browser = await chromium.launch();
  for (const s of SCENARIOS) {
    const context = await browser.newContext({
      viewport: s.viewport,
      deviceScaleFactor: 2,
      colorScheme: s.theme === 'light' ? 'light' : 'dark',
    });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });

    await page.evaluate((theme) => {
      localStorage.setItem('character-counter:theme', theme);
      document.documentElement.dataset.theme = theme;
    }, s.theme);

    if (s.fill) {
      await page.fill('#text-input', SAMPLE_TEXT);
      await page.evaluate(() => {
        document.getElementById('text-input').dispatchEvent(new Event('input'));
      });
    }

    await page.waitForTimeout(350);

    const outPath = path.join(OUT, `${s.name}.png`);
    await page.screenshot({ path: outPath, fullPage: true });
    console.log(`Wrote ${outPath}`);
    await context.close();
  }
  await browser.close();
}

capture().catch((err) => {
  console.error(err);
  process.exit(1);
});
