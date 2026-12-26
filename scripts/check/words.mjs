// Sapaan, menu, dan gambar pratinjau di seluruh situs.
import { readdirSync } from 'node:fs';
import { samples } from './fake-shazydoc.mjs';
import { check, openPage } from './helpers.mjs';

const PRODUCTS = ['shazydoc', 'latihskd', 'toolbox'];

// Judul, ringkasan, dan isi artikel adalah tulisan pemilik, jadi dilewati.
check('words', async () => {
  const bad = [];
  const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('index.html') && !f.startsWith('en/'));
  const expected = 4 + 1 + samples.length;
  if (pages.length !== expected) bad.push(`${pages.length} halaman Indonesia, harusnya ${expected}`);
  for (const f of pages) {
    const page = await openPage(`/${f.replace(/index\.html$/, '')}`, { noJs: true });
    const own = await page.evaluate(() => {
      const head = document.querySelector('.prose') ? '' : document.head.outerHTML;
      document.querySelectorAll('[data-tulisan]').forEach((e) => e.remove());
      return head + document.body.outerHTML;
    });
    const text = own.replace(/%[0-9A-F]{2}/gi, (c) => (c === '%20' ? ' ' : c));
    for (const m of text.matchAll(/.{0,50}\b(saya|anda)\b.{0,30}/gi)) bad.push(`${f}: ${m[0]}`);
    await page.close();
  }
  return bad;
}, { needsDist: true });

check('products', async () => {
  const bad = [];
  for (const slug of PRODUCTS) {
    const page = await openPage(`/produk/${slug}/`);
    const nav = await page.$$eval('header nav a', (as) => as.map((a) => [a.textContent.trim(), a.getAttribute('href')]));
    if (!nav.some(([t, h]) => t === 'Layanan' && h === '/#paket')) bad.push(`${slug}: menu Layanan tidak ada`);
    if ((await page.evaluate(() => document.body.innerText)).includes('Jasa Custom')) bad.push(`${slug}: masih ada "Jasa Custom"`);
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
    const first = await theme();
    await page.click('[data-theme-toggle]');
    // Temanya terpasang di dalam transisi, jadi tidak langsung.
    const changed = await page.waitForFunction((t) => document.documentElement.dataset.theme !== t, { timeout: 2000 }, first).catch(() => null);
    if (!changed) bad.push(`${slug}: tombol tema tidak jalan`);
    if (page.errors.length) bad.push(`${slug}: ${page.errors}`);
  }
  return bad;
});

check('preview', async () => {
  const bad = [];
  for (const [path, file] of [['/', 'og.png'], ['/en/', 'og-en.png'], ['/produk/shazydoc/', 'og.png']]) {
    const page = await openPage(path);
    const url = await page.$eval('meta[property="og:image"]', (m) => m.content);
    if (url !== `https://shaziadev.id/${file}`) bad.push(`${path}: og:image ${url}`);
    const alt = await page.$eval('meta[property="og:image:alt"]', (m) => m.content);
    if (/kerjaan meja/.test(alt)) bad.push(`${path}: keterangan gambar masih yang lama`);
    const res = await fetch(new URL(`/${file}`, page.url()));
    if (!res.ok) { bad.push(`${file} tidak ada`); continue; }
    // Ukuran PNG ada di 24 byte pertamanya.
    const png = Buffer.from(await res.arrayBuffer());
    const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
    if (width !== 1200 || height !== 630) bad.push(`${file} berukuran ${width}x${height}`);
  }
  return bad;
});
