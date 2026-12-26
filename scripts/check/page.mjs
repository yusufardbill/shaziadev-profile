// Susunan dan tautan beranda, di dua bahasa.
import { check, hold, isVisible, LANGS, openPage, sleep } from './helpers.mjs';

const isHeavy = (r) => ['font', 'image'].includes(r.resourceType());

check('anchors', async () => {
  const bad = [];
  for (const [lang, path] of LANGS)
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const top = {};
      for (const id of ['check', 'laporan', 'paket', 'produk', 'jasa-custom']) {
        const page = await openPage(`${path}#${id}`, { width, height, before: hold(isHeavy, 1500) });
        await page.evaluate(() => document.fonts.ready);
        await sleep(400);
        top[id] = await page.evaluate((i) => document.getElementById(i)?.getBoundingClientRect().top ?? null, id);
        if (top[id] === null) bad.push(`${lang} ${width}: #${id} tidak ada`);
        else if (Math.abs(top[id]) > 2) bad.push(`${lang} ${width}: #${id} berada ${Math.round(top[id])}px dari atas`);
        await page.close();
      }
    }
  return bad;
});

check('sideways', async () => {
  const bad = [];
  for (const [lang, path] of LANGS)
    for (const width of [320, 360, 390, 412, 430, 640, 768, 960, 1280, 1920]) {
      const page = await openPage(path, { width, height: 800 });
      const over = await page.evaluate(() => {
        const wide = [...document.querySelectorAll('body *')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.right > innerWidth + 1 && !e.closest('.tw, .diff, svg, .stage') && getComputedStyle(e).position !== 'absolute';
        });
        return { scroll: document.documentElement.scrollWidth - innerWidth, wide: wide.slice(0, 3).map((e) => `${e.tagName}.${e.className}`) };
      });
      if (over.scroll > 0) bad.push(`${lang} ${width}: bisa digeser ${over.scroll}px`);
      if (over.wide.length) bad.push(`${lang} ${width}: terpotong di kanan: ${over.wide.join(', ')}`);
      await page.close();
    }
  return bad;
});

const WA = {
  id: [
    'Halo Shazia Dev, mau minta pre-launch check.',
    'Halo Shazia Dev, mau tanya harga pre-launch check.',
    'Halo Shazia Dev, mau tanya harga review kode dan keamanan.',
    'Halo Shazia Dev, mau tanya harga setup dan rawat server.',
    'Halo Shazia Dev, mau minta pre-launch check.',
    null,
  ],
  en: [
    "Hi Shazia Dev, I'd like a pre-launch check.",
    'Hi Shazia Dev, what does a pre-launch check cost?',
    'Hi Shazia Dev, what does a code and security review cost?',
    'Hi Shazia Dev, what does server setup and care cost?',
    "Hi Shazia Dev, I'd like a pre-launch check.",
    null,
  ],
};
check('whatsapp', async () => {
  const bad = [];
  for (const [lang, path] of LANGS) {
    const page = await openPage(path);
    const links = await page.$$eval('a[href*="wa.me"]', (as) => as.map((a) => a.href));
    const texts = links.map((l) => new URL(l).searchParams.get('text'));
    if (JSON.stringify(texts) !== JSON.stringify(WA[lang])) bad.push(`${lang}: ${JSON.stringify(texts)}`);
    if (links.some((l) => new URL(l).pathname !== '/6285189260535')) bad.push(`${lang}: nomor salah`);
  }
  return bad;
});

check('languages', async () => {
  const bad = [];
  const site = 'https://shaziadev.id';
  for (const [lang, path] of LANGS) {
    const page = await openPage(path);
    const got = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      canonical: document.querySelector('link[rel=canonical]')?.href,
      alternates: Object.fromEntries([...document.querySelectorAll('link[hreflang]')].map((l) => [l.hreflang, l.href])),
      switch: Object.fromEntries([...document.querySelectorAll('header a[hreflang]')].map((a) => [a.hreflang, [a.getAttribute('href'), a.getAttribute('aria-current')]])),
    }));
    const want = {
      lang,
      canonical: site + path,
      alternates: { id: `${site}/`, en: `${site}/en/`, 'x-default': `${site}/` },
      switch: { id: ['/', lang === 'id' ? 'true' : null], en: ['/en/', lang === 'en' ? 'true' : null] },
    };
    for (const k of Object.keys(want)) if (JSON.stringify(got[k]) !== JSON.stringify(want[k])) bad.push(`${lang}: ${k} = ${JSON.stringify(got[k])}`);
  }
  return bad;
});

check('static', async () => {
  const bad = [];
  for (const [lang, path] of LANGS) {
    const page = await openPage(path, { noJs: true });
    for (const s of ['h1', 'img.boards']) if (!(await isVisible(page, s))) bad.push(`${lang}: ${s} tidak terlihat`);
    const fills = await page.$$eval('.flow.wide .fill', (els) => els.filter((e) => getComputedStyle(e).opacity === '1').length);
    if (fills !== 4) bad.push(`${lang}: ${fills} kotak bertanda, harusnya 4`);
    if (!(await page.$('.replay')) || (await isVisible(page, '.replay'))) bad.push(`${lang}: tombol putar ulang harus ada dan tersembunyi`);
    const google = page.requests.filter((u) => /fonts\.(googleapis|gstatic)\.com/.test(u));
    if (google.length) bad.push(`${lang}: masih meminta ${google[0]}`);
  }
  return bad;
});
