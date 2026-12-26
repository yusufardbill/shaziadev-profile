// Animasi papan di layar pertama dan gambar cadangannya.
import { gzipSync } from 'node:zlib';
import { check, hold, isVisible, LANGS, openPage, sleep, state } from './helpers.mjs';

const SIZES = [[961, 700], [1024, 768], [1088, 547], [1152, 720], [1280, 640], [1280, 800], [1366, 768], [1440, 700], [1440, 900], [1536, 730], [1728, 990], [1920, 1080], [2560, 1300]];
const STILL = 'img.boards';
const LIVE = 'canvas.boards-live';
const isScript = (r) => r.resourceType() === 'script' && r.url().includes('/_astro/');
const isBoards = (r) => /\/_astro\/boards\./.test(r.url());

const reached = (page, want, timeout = 12000) => page.waitForFunction((s, w) => document.querySelector(s).dataset.state === w, { timeout }, LIVE, want);
const finish = async (page) => {
  await page.waitForFunction((s) => document.querySelector(s).dataset.state, { timeout: 12000 }, LIVE);
  await page.evaluate((s) => document.querySelector(s).dispatchEvent(new Event('boards:finish')), LIVE);
  await reached(page, 'done');
};
const onlyStill = async (page, label) => {
  const bad = [];
  if (!(await isVisible(page, STILL))) bad.push(`${label}: gambar diam tidak terlihat`);
  if (await isVisible(page, LIVE)) bad.push(`${label}: kanvas masih terlihat`);
  return bad;
};

/** Piksel papan yang masuk ke dalam jarak 8px dari teks dan tombol di layar pertama. */
const touching = (page, selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    // Isi kanvas WebGL hanya bisa dibaca di giliran yang sama dengan saat digambar.
    if (el.matches('canvas')) el.dispatchEvent(new Event('boards:finish'));
    const box = el.getBoundingClientRect();
    const o = document.createElement('canvas');
    o.width = Math.round(box.width);
    o.height = Math.round(box.height);
    const x = o.getContext('2d', { willReadFrequently: true });
    x.drawImage(el, 0, 0, o.width, o.height);
    const all = x.getImageData(0, 0, o.width, o.height).data;
    let solid = 0;
    for (let i = 3; i < all.length; i += 4) if (all[i] > 40) solid++;
    if (solid < all.length / 4 / 20) return ['papan tidak terbaca'];
    const targets = [...document.querySelectorAll('.hero h1, .hero__row > *')];
    return targets.map((e) => {
      const range = document.createRange();
      range.selectNodeContents(e);
      const q = e.matches('.btn') ? e.getBoundingClientRect() : range.getBoundingClientRect();
      const l = Math.max(0, q.left - 8 - box.left), t = Math.max(0, q.top - 8 - box.top);
      const r = Math.min(o.width, q.right + 8 - box.left), b = Math.min(o.height, q.bottom + 8 - box.top);
      if (r <= l || b <= t) return 0;
      const d = x.getImageData(l, t, Math.max(1, r - l), Math.max(1, b - t)).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
      return n;
    });
  }, selector);

check('touch', async () => {
  const bad = [];
  for (const [lang, path] of LANGS)
    for (const [width, height] of SIZES) {
      const live = await openPage(path, { width, height });
      await finish(live);
      const still = await openPage(path, { width, height, reduced: true });
      for (const [page, selector] of [[live, LIVE], [still, STILL]]) {
        const hits = await touching(page, selector);
        if (hits.length !== 4) bad.push(`${lang} ${width}x${height}: hanya ${hits.length} bagian teks ditemukan`);
        if (hits.some(Boolean)) bad.push(`${lang} ${width}x${height} ${selector}: menyentuh ${hits}`);
      }
      await live.close();
      await still.close();
    }
  return bad;
});

check('boards', async () => {
  const bad = [];

  const normal = await openPage('/');
  await reached(normal, 'playing');
  await reached(normal, 'done');
  if (!(await isVisible(normal, LIVE))) bad.push('normal: kanvas tidak terlihat');
  if (await isVisible(normal, STILL)) bad.push('normal: gambar diam masih terlihat');
  if (normal.errors.length) bad.push(`normal: ${normal.errors}`);
  await normal.setViewport({ width: 390, height: 844 });
  await sleep(500);
  bad.push(...(await onlyStill(normal, 'putar layar')));
  if (!(await normal.$eval(STILL, (i) => i.currentSrc.includes('still-tall')))) bad.push('putar layar: bukan gambar tegak');

  // Layar diputar, atau 3D dicabut, selagi papan masih disiapkan (gambarnya sedang diunduh).
  const isTexture = (r) => /\/_astro\/(ui|code|db|bad)\./.test(r.url());
  const whileLoading = async (act) => {
    let acted;
    const page = await openPage('/', { before: (p) => hold((r) => isTexture(r) && ((acted ??= act(p)), true), 1200)(p) });
    await sleep(3000);
    if (!acted) bad.push('gambar papan tidak pernah diminta');
    return page;
  };
  const turned = await whileLoading((p) => p.setViewport({ width: 390, height: 844 }));
  bad.push(...(await onlyStill(turned, 'putar layar saat memuat')));
  const revoked = await whileLoading((p) => p.evaluate((s) => document.querySelector(s).getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(), LIVE));
  bad.push(...(await onlyStill(revoked, '3D dicabut saat memuat')));

  const network = (value) => (page) => page.evaluateOnNewDocument((v) => Object.defineProperty(navigator, 'connection', { get: () => v }), value);
  for (const [label, options] of [
    ['gerak dikurangi', { reduced: true }],
    ['hemat data', { before: network({ saveData: true, effectiveType: '4g' }) }],
    ['jaringan 3g', { before: network({ saveData: false, effectiveType: '3g' }) }],
  ]) {
    const page = await openPage('/', options);
    await sleep(1500);
    bad.push(...(await onlyStill(page, label)));
    if (page.requests.some((u) => isBoards({ url: () => u }))) bad.push(`${label}: tetap mengunduh kode 3D`);
  }

  const plain = await openPage('/', { noWebgl: true });
  await sleep(2500);
  bad.push(...(await onlyStill(plain, 'tanpa WebGL')));

  const late = await openPage('/', { before: hold(isBoards, 6000) });
  await sleep(4500);
  bad.push(...(await onlyStill(late, 'kode terlambat, detik 4,5')));
  await sleep(4500);
  bad.push(...(await onlyStill(late, 'kode terlambat, detik 9')));

  const missing = await openPage('/', { before: hold(isScript, Infinity) });
  await sleep(4500);
  bad.push(...(await onlyStill(missing, 'script gagal diunduh')));

  const lost = await openPage('/');
  await finish(lost);
  await lost.evaluate((s) => document.querySelector(s).getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(), LIVE);
  await sleep(500);
  bad.push(...(await onlyStill(lost, '3D dicabut browser')));
  return bad;
});

check('budget', async () => {
  const bad = [];
  const page = await openPage('/');
  await page.waitForFunction((s) => document.querySelector(s).dataset.state, { timeout: 12000 }, LIVE);
  const files = [...new Set(page.requests.filter((u) => u.includes('/_astro/') && u.endsWith('.js')))];
  if (!files.length) return ['tidak ada JavaScript yang diunduh'];
  let total = 0;
  for (const u of files) {
    const res = await fetch(u, { headers: { 'accept-encoding': 'gzip' } });
    if (state.live && res.headers.get('content-encoding') !== 'gzip') bad.push(`${u} tidak dikompres`);
    total += gzipSync(Buffer.from(await res.arrayBuffer()), { level: 6 }).length;
  }
  if (total > 153600) bad.push(`JavaScript ${total} byte setelah gzip, paling besar 153600`);
  else console.log(`      JavaScript ${total} byte setelah gzip`);
  return bad;
});
