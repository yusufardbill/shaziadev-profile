// Buat ikon PNG (header, favicon, apple-touch) dari public/favicon.svg. Jalankan: npm run icons
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome tidak ditemukan. Set CHROME_PATH.');
const pub = (f) => fileURLToPath(new URL(`../public/${f}`, import.meta.url));
// SVG di-inline sebagai data URI supaya pasti termuat di halaman kosong.
const svg = 'data:image/svg+xml;base64,' + readFileSync(pub('favicon.svg')).toString('base64');

const targets = [
  ['logo-64.png', 64, 0.06],
  ['logo-128.png', 128, 0.06],
  ['favicon-32.png', 32, 0.02],
  ['apple-touch-icon.png', 180, 0.12],
];
const b = await puppeteer.launch({ executablePath: chrome, headless: true });
const p = await b.newPage();
for (const [name, size, pad] of targets) {
  await p.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0"><div style="width:${size}px;height:${size}px;background:#171B1E;display:grid;place-items:center"><img src="${svg}" style="width:${Math.round(size * (1 - pad * 2))}px;height:auto"></div></body></html>`);
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await p.screenshot({ path: pub(name), type: 'png' });
  console.log('wrote', name);
}
await b.close();
