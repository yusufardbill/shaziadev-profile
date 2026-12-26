// Daftar artikel, halaman baca, dan jalan masuknya. Isinya dari fake-shazydoc.mjs.
import { check, hold, isVisible, openPage, sleep } from './helpers.mjs';
import { samples } from './fake-shazydoc.mjs';

const SCREENS = [[1440, 900], [390, 844]];
const url = (a) => `/artikel/${a.slug}/`;
const [full, updated, bare] = samples;
/** Ringkasan yang tampil: yang diisi otomatis oleh Shazydoc tidak ditampilkan. */
const summary = (a) => (a === bare ? null : a.description);
/** Artikel yang gambar pembukanya adalah sampulnya. */
const opening = [full, updated];
const DAYS = ['26 Desember 2026', '20 Desember 2026', '12 Desember 2026', '1 Desember 2026'];

const rows = (page) =>
  page.$$eval('.post', (els) =>
    els.map((e) => ({
      title: e.querySelector('h2, h3').textContent.trim(),
      links: [...e.querySelectorAll('a')].map((a) => a.getAttribute('href')),
      day: e.querySelector('time').textContent.trim(),
      summary: e.querySelector('p')?.textContent.trim() ?? null,
      images: e.querySelectorAll('img').length,
    })),
  );
const want = samples.map((a, i) => ({ title: a.title, links: [url(a)], day: DAYS[i], summary: summary(a), images: a.cover ? 1 : 0 }));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

check('articles', async () => {
  const bad = [];
  for (const [width, height] of SCREENS) {
    const say = (m) => bad.push(`${width}: ${m}`);

    const list = await openPage('/artikel/', { width, height });
    if (!same(await list.$$eval('h1', (h) => h.map((e) => e.textContent.trim())), ['Artikel'])) say('daftar: h1 bukan "Artikel"');
    if (!same(await rows(list), want)) say(`daftar: ${JSON.stringify(await rows(list))}`);

    const home = await openPage('/', { width, height });
    if (!same(await rows(home), want.slice(0, 3))) say(`beranda: ${JSON.stringify(await rows(home))}`);
    const order = await home.evaluate(() => {
      const [a, b, c] = ['#produk', '#artikel', '.ask'].map((s) => document.querySelector(s));
      return !!(a.compareDocumentPosition(b) & 4 && b.compareDocumentPosition(c) & 4);
    });
    if (!order) say('beranda: bagian artikel tidak di antara produk dan ajakan');
    if (!(await home.$('#artikel a.quiet[href="/artikel/"]'))) say('beranda: tidak ada "Semua artikel"');

    for (const [i, a] of samples.entries()) {
      const page = await openPage(url(a), { width, height });
      const got = await page.evaluate(() => ({
        title: document.title,
        h1: [...document.querySelectorAll('h1')].map((e) => e.textContent.trim()),
        dates: [...document.querySelectorAll('.top time')].map((e) => [e.dateTime, e.textContent.trim()]),
        words: document.querySelector('.top__date').textContent.replace(/\s+/g, ' ').trim(),
        back: document.querySelector('.back a')?.getAttribute('href'),
        wa: [...document.querySelectorAll('a[href*="wa.me"][href*="text="]')].map((e) => new URL(e.href).searchParams.get('text')),
        lang: document.querySelectorAll('.lang').length,
        cover: document.querySelectorAll('img.cover').length,
        coverAlt: document.querySelector('img.cover')?.alt ?? null,
        twice: [...document.querySelectorAll('article img')].map((e) => e.src).filter((s, n, all) => all.indexOf(s) !== n),
        coverSize: [document.querySelector('img.cover')].filter(Boolean).map((e) => [e.clientWidth > Number(e.getAttribute('width')), e.clientHeight > innerHeight * 0.81, Math.abs(e.clientWidth / e.clientHeight - e.getAttribute('width') / e.getAttribute('height')) > 0.02]).flat(),
        lead: document.querySelector('.top__lead')?.textContent.trim() ?? '',
      }));
      await page.$$eval('img', (els) => els.forEach((e) => (e.loading = 'eager')));
      await page.waitForFunction(() => [...document.images].every((e) => e.complete), { timeout: 5000 }).catch(() => say(`${a.slug}: gambar tidak selesai dimuat`));
      const broken = await page.$$eval('img', (els) => els.filter((e) => !e.naturalWidth).map((e) => e.src));
      if (broken.length) say(`${a.slug}: gambar rusak ${broken}`);
      const dates = [[a.published_on, DAYS[i]]];
      if (a === updated) dates.push(['2026-12-22', '22 Desember 2026']);
      const words = a === updated ? '20 Desember 2026 Diperbarui 22 Desember 2026' : DAYS[i];
      for (const [k, v] of Object.entries({
        title: `${a.title} | Shazia Dev`, h1: [a.title], dates, words, back: '/artikel/', wa: ['Halo Shazia Dev, mau minta pre-launch check.'], lang: 0, cover: opening.includes(a) ? 1 : 0, twice: [], lead: summary(a) ?? '',
        coverAlt: a === full ? 'Papan kode' : a === updated ? 'Layar HP' : null,
        coverSize: opening.includes(a) ? [false, false, false] : [],
      })) if (!same(got[k], v)) say(`${a.slug}: ${k} = ${JSON.stringify(got[k])}`);
      if (page.requests.some((u) => /three|boards/i.test(u))) say(`${a.slug}: script papan 3D ikut dimuat`);
      if (page.errors.length) say(`${a.slug}: ${page.errors}`);
    }
  }
  return bad;
}, { needsDist: true });

check('articles-menu', async () => {
  const bad = [];
  for (const [width, height] of SCREENS)
    for (const [path, header] of [['/', true], ['/artikel/', true], [url(full), true], ['/produk/toolbox/', false]]) {
      const page = await openPage(path, { width, height });
      if (!(await isVisible(page, 'footer a[href="/artikel/"]'))) bad.push(`${width} ${path}: "Artikel" tidak ada di footer`);
      if (!header) continue;
      if ((await isVisible(page, 'header nav a[href="/artikel/"]')) !== width > 1000) bad.push(`${width} ${path}: "Artikel" di header ${width > 1000 ? 'tidak ada' : 'harusnya tersembunyi'}`);
    }
  const en = await openPage('/en/');
  if ((await en.content()).includes('/artikel')) bad.push('/en/ menautkan ke artikel');

  const read = await openPage(url(bare));
  const links = await read.$$eval('header a', (as) => as.map((a) => a.getAttribute('href')));
  if (!same(links, ['/', '/#check', '/#laporan', '/#paket', '/#produk', '/artikel/'])) bad.push(`menu halaman baca: ${links}`);
  const home = await openPage('/');
  for (const l of links.filter((l) => l.includes('#'))) if (!(await home.$(l.slice(1)))) bad.push(`${l} tidak ada di beranda`);
  return bad;
}, { needsDist: true });

check('articles-layout', async () => {
  const bad = [];
  for (const path of ['/', '/artikel/', ...samples.map(url)])
    for (const width of [320, 390, 768, 1440]) {
      const page = await openPage(path, { width, height: 800 });
      const got = await page.evaluate(() => {
        const own = '.tw, pre';
        const wide = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(own) && !e.closest('.sr-only'));
        return {
          scroll: document.documentElement.scrollWidth - innerWidth,
          wide: wide.slice(0, 3).map((e) => `${e.tagName}.${e.className}`),
          // Tulisan yang keluar dari layar tidak terlihat dari ukuran kotaknya.
          cut: [...document.querySelectorAll('body :is(a, p, li, h1, h2, h3, td, th, time, span)')].filter((e) => !e.closest(own) && !e.closest('.sr-only') && e.getClientRects().length).filter((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return [...range.getClientRects()].some((r) => r.right > innerWidth + 1);
          }).map((e) => `${e.tagName}.${e.className}`).slice(0, 3),
          boxes: [...document.querySelectorAll(own)].filter((e) => e.scrollWidth > e.clientWidth + 1 && !/auto|scroll/.test(getComputedStyle(e).overflowX)).map((e) => e.className),
          moving: ['.tw', '.astro-code'].filter((s) => [...document.querySelectorAll(s)].some((e) => e.scrollWidth > e.clientWidth + 1)),
          // Isi butir harus mengalir seperti kalimat, bukan jadi kolom-kolom.
          columns: [...document.querySelectorAll('.prose li')].filter((e) => /flex|grid/.test(getComputedStyle(e).display)).length,
          stretched: [...document.querySelectorAll('.prose img')].filter((e) => e.clientWidth > Number(e.getAttribute('width'))).map((e) => e.src),
        };
      });
      const say = (m) => bad.push(`${path} ${width}: ${m}`);
      if (got.scroll > 0) say(`bisa digeser ${got.scroll}px`);
      if (got.wide.length) say(`terpotong di kanan: ${got.wide}`);
      if (got.cut.length) say(`tulisan terpotong di: ${got.cut}`);
      if (got.boxes.length) say(`tidak bisa digeser sendiri: ${got.boxes}`);
      if (got.columns) say(`${got.columns} butir daftar pecah jadi kolom`);
      if (got.stretched.length) say(`gambar ditarik melebihi ukurannya: ${got.stretched}`);
      if (path === url(full) && width === 390 && got.moving.length !== 2) say(`yang bisa digeser hanya ${got.moving}`);
      await page.close();
    }
  return bad;
}, { needsDist: true });

check('articles-safe', async () => {
  const bad = [];
  const page = await openPage(url(full), { before: (p) => p.evaluateOnNewDocument(() => { window.alerts = []; window.alert = (m) => window.alerts.push(m); }) });
  const alerts = await page.evaluate(() => window.alerts);
  if (alerts.length) bad.push(`alert jalan: ${alerts}`);
  const got = await page.evaluate(() => {
    const p = document.querySelector('.prose');
    return { text: p.innerText, tags: p.querySelectorAll('script, iframe, b, [onerror], a[href^="javascript"]').length };
  });
  if (got.tags) bad.push(`${got.tags} elemen mentah lolos`);
  for (const t of ["<script>alert('kalimat')</script>", "<script>alert('blok')</script>", 'onerror="alert(\'gambar\')"', 'tautan aneh']) if (!got.text.includes(t)) bad.push(`tidak tampil sebagai tulisan: ${t}`);
  return bad;
}, { needsDist: true });

const drawn = (page) =>
  page.$$eval('.prose pre.mermaid', (els) =>
    els.map((e) => {
      const svg = e.querySelector('svg');
      const box = svg?.getBoundingClientRect();
      return {
        text: e.textContent.trim().slice(0, 30),
        svg: !!svg,
        height: Math.round(box?.height ?? 0),
        node: Math.round(svg?.querySelector('.node')?.getBoundingClientRect().width ?? 0),
        outside: svg ? [...svg.querySelectorAll('.node')].filter((n) => { const r = n.getBoundingClientRect(); return r.right > box.right + 1 || r.bottom > box.bottom + 1; }).length : 0,
        scrolls: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'auto',
        visible: getComputedStyle(e).visibility !== 'hidden' && e.clientHeight > 40,
      };
    }),
  );
const settled = (page, n) => page.waitForFunction((k) => document.querySelectorAll('pre.mermaid svg').length >= k, { timeout: 8000 }, n).catch(() => null);

check('diagrams', async () => {
  const bad = [];
  for (const reduced of [false, true])
    for (const [width, height] of SCREENS) {
      const say = (m) => bad.push(`${width}${reduced ? ' kurangi gerak' : ''}: ${m}`);
      const one = await openPage(url(full), { width, height, reduced });
      await settled(one, 1);
      const [d] = await drawn(one);
      if (!d.svg) { say('diagram tidak digambar'); continue; }
      if (d.node < 80 || d.height > 400 || d.outside) say(`diagram salah ukur: ${JSON.stringify(d)}`);
      if (d.scrolls !== width < 800) say(`diagram ${d.scrolls ? '' : 'tidak '}bisa digeser`);
      const font = await one.$eval('.mermaid .nodeLabel', (e) => getComputedStyle(e).fontFamily);
      if (!font.includes('Rethink Sans')) say(`font diagram ${font}`);

      const three = await openPage(url(updated), { width, height, reduced });
      await settled(three, 2);
      await sleep(300);
      const got = await drawn(three);
      if (!same(got.map((g) => g.svg), [true, false, true])) say(`diagram jadi: ${got.map((g) => g.svg)}`);
      if (!got[1].text.startsWith('flowchart LR') || !got[1].visible) say('sumber diagram yang salah tidak terlihat');
      if (/syntax error/i.test(await three.evaluate(() => document.body.textContent))) say('muncul "Syntax error"');
      const left = await three.evaluate(() => [...document.body.children].filter((e) => !['HEADER', 'MAIN', 'FOOTER', 'SCRIPT'].includes(e.tagName)).map((e) => e.id || e.tagName));
      if (left.length) say(`sisa di halaman: ${left}`);
      if ((await three.evaluate(() => document.documentElement.scrollWidth - innerWidth)) > 0) say('halaman bisa digeser');
      if (three.errors.length || one.errors.length) say(`${one.errors} ${three.errors}`);
    }

  const own = (page) => page.requests.filter((u) => u.includes('/_astro/') && u.endsWith('.js'));
  const none = await openPage(url(bare));
  if (own(none).length) bad.push(`artikel tanpa diagram memuat ${own(none)}`);

  const plain = await openPage(url(full), { noJs: true });
  if (!(await drawn(plain))[0].text.startsWith('flowchart LR')) bad.push('tanpa JavaScript: sumber tidak tampil');
  let blocked = 0;
  const cut = await openPage(url(full), { before: hold((r) => /mermaid/i.test(r.url()) && ++blocked > 0, Infinity) });
  await sleep(800);
  if (!blocked) bad.push('berkas Mermaid tidak ketemu untuk diblokir');
  const [c] = await drawn(cut);
  if (c.svg || !c.visible || !c.text.startsWith('flowchart LR')) bad.push(`Mermaid diblokir: ${JSON.stringify(c)}`);
  if (cut.errors.length) bad.push(`Mermaid diblokir: ${cut.errors}`);
  return bad;
}, { needsDist: true });
