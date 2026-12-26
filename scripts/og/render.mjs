// Membuat gambar pratinjau tautan (1200x630) untuk tiap bahasa dari og.html. Jalankan: npm run og
// Butuh Google Chrome terpasang, atau set CHROME_PATH.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { landing } from '../../src/data/landing.ts';

const candidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const executablePath = candidates.find((p) => p && existsSync(p));
if (!executablePath) throw new Error('Chrome tidak ditemukan. Set CHROME_PATH.');

const root = new URL('../../', import.meta.url);
const logo = readFileSync(new URL('src/assets/logo-mark.svg', root), 'utf8');

const browser = await puppeteer.launch({ executablePath, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
for (const [lang, text] of Object.entries(landing)) {
  await page.goto(new URL('og.html', import.meta.url).href);
  await page.evaluate(async (title, svg, still) => {
    document.querySelector('.brand').insertAdjacentHTML('afterbegin', svg);
    document.querySelector('h1').append(...title.map((t) => Object.assign(document.createElement('span'), { textContent: t })));
    const img = document.querySelector('img');
    img.src = still;
    await img.decode();
    await document.fonts.ready;
  }, text.hero.title, logo, new URL(`src/assets/landing/${lang}/still.webp`, root).href);
  const out = fileURLToPath(new URL(`public${text.ogImage}`, root));
  await page.screenshot({ path: out, type: 'png' });
  console.log('wrote', out);
}
await browser.close();
