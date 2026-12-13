// Ubah public/big_logo.jpeg jadi wordmark transparan (public/brand/wordmark.webp + .png)
// untuk animasi pembuka. Latar gelap dibuang berdasarkan jarak warna ke warna latar.
// Jalankan: npm run wordmark
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome tidak ditemukan. Set CHROME_PATH.');
const pub = (f) => fileURLToPath(new URL(`../public/${f}`, import.meta.url));
const src = 'data:image/jpeg;base64,' + readFileSync(pub('big_logo.jpeg')).toString('base64');

const b = await puppeteer.launch({ executablePath: chrome, headless: true });
const p = await b.newPage();
const out = await p.evaluate(async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = new OffscreenCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, w, h);
  const px = d.data;
  // Warna latar = rata-rata 4 sudut.
  const corners = [[4, 4], [w - 5, 4], [4, h - 5], [w - 5, h - 5]];
  const bg = [0, 1, 2].map((k) => corners.reduce((s, [x, y]) => s + px[(y * w + x) * 4 + k], 0) / 4);
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let i = 0; i < px.length; i += 4) {
    // Alpha = seberapa jauh piksel dari latar (dinormalisasi per kanal).
    let a = 0;
    for (let k = 0; k < 3; k++) a = Math.max(a, Math.abs(px[i + k] - bg[k]) / (px[i + k] > bg[k] ? 255 - bg[k] : bg[k]));
    a = Math.min(1, Math.max(0, (a - 0.06) / 0.94));
    if (a > 0) {
      // Un-premultiply supaya tepi huruf tidak keruh.
      for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, Math.max(0, bg[k] + (px[i + k] - bg[k]) / a));
      const n = i / 4, x = n % w, y = (n / w) | 0;
      if (a > 0.15) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    }
    px[i + 3] = Math.round(a * 255);
  }
  ctx.putImageData(d, 0, 0);
  const pad = 12;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1, chh = maxY - minY + 1;
  const crop = new OffscreenCanvas(cw, chh);
  crop.getContext('2d').drawImage(c, minX, minY, cw, chh, 0, 0, cw, chh);
  const toB64 = async (type, q) => {
    const blob = await crop.convertToBlob({ type, quality: q });
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = ''; for (const x of buf) s += String.fromCharCode(x);
    return btoa(s);
  };
  const hex = '#' + bg.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  return { webp: await toB64('image/webp', 0.86), png: await toB64('image/png'), w: cw, h: chh, bg: hex };
}, src);
await b.close();
writeFileSync(pub('brand/wordmark.webp'), Buffer.from(out.webp, 'base64'));
writeFileSync(pub('brand/wordmark.png'), Buffer.from(out.png, 'base64'));
console.log(`wordmark ${out.w}x${out.h}, latar ${out.bg}`);
