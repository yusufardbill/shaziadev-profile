// Alat bersama untuk pemeriksaan di browser. Cek didaftarkan lewat check(), dijalankan oleh run.mjs.
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const candidates = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const executablePath = candidates.find((p) => p && existsSync(p));

export const LANGS = [['id', '/'], ['en', '/en/']];
export const checks = new Map();
/** fn mengembalikan daftar kegagalan. needsDist: cek memakai dist/ atau artikel contoh, jadi dilewati saat memeriksa situs yang sudah tayang. */
export const check = (name, fn, { needsDist = false } = {}) => checks.set(name, { fn, needsDist });

export const state = { base: '', live: false };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browsers = {};
const contexts = new Set();
async function browser(noWebgl) {
  const key = noWebgl ? 'plain' : 'gpu';
  const args = noWebgl ? ['--disable-gpu', '--disable-3d-apis'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'];
  return (browsers[key] ??= await puppeteer.launch({ executablePath, headless: true, args }));
}

/** Membuka halaman di profil bersih. `before` dipanggil sebelum alamat dibuka (untuk menahan atau memblokir berkas). */
export async function openPage(path, { width = 1440, height = 900, scale = 1, reduced = false, noJs = false, noWebgl = false, before } = {}) {
  const context = await (await browser(noWebgl)).createBrowserContext();
  contexts.add(context);
  const page = await context.newPage();
  page.errors = [];
  page.requests = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('request', (r) => page.requests.push(r.url()));
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  if (noJs) await page.setJavaScriptEnabled(false);
  if (before) await before(page);
  await page.goto(state.base + path, { waitUntil: 'load' });
  return page;
}

/** Menahan permintaan yang cocok selama ms, atau memblokirnya kalau ms = Infinity. */
export const hold = (match, ms) => async (page) => {
  await page.setRequestInterception(true);
  page.on('request', async (r) => {
    if (match(r)) {
      if (ms === Infinity) return r.abort();
      await sleep(ms);
    }
    r.continue().catch(() => {});
  });
};

/** Elemen benar-benar terlihat: punya ukuran, tidak transparan, tidak disembunyikan, sampai ke induknya. */
export const isVisible = (page, selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el || !el.getClientRects().length) return false;
    for (let e = el; e; e = e.parentElement) {
      const c = getComputedStyle(e);
      if (Number(c.opacity) < 0.99 || c.visibility === 'hidden') return false;
    }
    return true;
  }, selector);

export async function closePages() {
  for (const c of contexts) await c.close().catch(() => {});
  contexts.clear();
}
export async function closeBrowsers() {
  for (const b of Object.values(browsers)) await b.close();
}
