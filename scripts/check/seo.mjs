// Yang dibaca Google, Threads, dan pembaca RSS. Bagian umumnya juga jalan di situs yang sudah tayang.
import { check, openPage, state } from './helpers.mjs';
import { samples } from './fake-shazydoc.mjs';

const SITE = 'https://shaziadev.id';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const get = (path) => fetch(state.base + path, { redirect: 'manual' });

/** Membaca XML di browser; kesalahannya dikembalikan. */
const xml = (page, text, read) =>
  page.evaluate((t, body) => {
    const doc = new DOMParser().parseFromString(t, 'application/xml');
    const error = doc.querySelector('parsererror');
    if (error) return { error: error.textContent.slice(0, 200) };
    return new Function('doc', `return ${body}`)(doc);
  }, text, read);

check('sitemap', async () => {
  const bad = [];
  const page = await openPage('/');
  const res = await get('/sitemap.xml');
  if (!res.ok) return [`/sitemap.xml menjawab ${res.status}`];
  const urls = await xml(page, await res.text(), `[...doc.querySelectorAll('url')].map((u) => ({
    loc: u.querySelector('loc').textContent, lastmod: u.querySelector('lastmod')?.textContent ?? null,
    langs: [...u.children].filter((c) => c.localName === 'link').map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')]),
  }))`);
  if (urls.error) return [`sitemap: ${urls.error}`];
  const langs = [['id', `${SITE}/`], ['en', `${SITE}/en/`], ['x-default', `${SITE}/`]];
  for (const path of ['/', '/en/']) if (!same(urls.find((u) => u.loc === SITE + path)?.langs, langs)) bad.push(`${path}: pasangan bahasa salah`);
  for (const p of ['shazydoc', 'latihskd', 'toolbox']) if (!urls.some((u) => u.loc === `${SITE}/produk/${p}/`)) bad.push(`${p} tidak ada`);
  if (!state.live) {
    const got = urls.filter((u) => u.loc.includes('/artikel')).map((u) => [u.loc.slice(SITE.length), u.lastmod]);
    const want = [['/artikel/', '2026-12-26'], ...samples.map((a, i) => [`/artikel/${a.slug}/`, i === 1 ? '2026-12-22' : a.published_on])];
    if (!same(got, want)) bad.push(`artikel: ${JSON.stringify(got)}`);
  }
  for (const { loc } of urls) {
    const path = loc.slice(SITE.length);
    const answer = await get(path);
    if (answer.status !== 200) { bad.push(`${loc} menjawab ${answer.status}`); continue; }
    const canonical = (await answer.text()).match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canonical !== loc) bad.push(`${loc}: alamat resminya ${canonical}`);
  }
  const robots = await get('/robots.txt');
  const text = await robots.text();
  if (!robots.ok || !/^User-agent: \*$/m.test(text) || !text.includes(`Sitemap: ${SITE}/sitemap.xml`) || /^Disallow: *\S/m.test(text)) bad.push(`robots.txt: ${robots.status} ${text.slice(0, 100)}`);
  return bad;
});

const meta = (page) =>
  page.evaluate(() => {
    const m = (key) => document.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.content ?? null;
    return {
      description: m('description'), type: m('og:type'), url: m('og:url'), image: m('og:image'), alt: m('og:image:alt'),
      published: m('article:published_time'), modified: m('article:modified_time'),
      canonical: document.querySelector('link[rel=canonical]').href,
      languages: document.querySelectorAll('link[hreflang]').length,
      rss: document.querySelector('link[type="application/rss+xml"]')?.getAttribute('href') ?? null,
      data: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)),
    };
  });

check('article-preview', async () => {
  const bad = [];
  const intro = 'Paragraf pertama artikel uji & isinya.';
  for (const [i, a] of samples.entries()) {
    const page = await openPage(`/artikel/${a.slug}/`);
    const got = await meta(page);
    const url = `${SITE}/artikel/${a.slug}/`;
    const image = a.cover ? `${SITE}/artikel/gambar/${a.cover.slice(0, 16)}-og.jpg` : `${SITE}/og.png`;
    const description = i === 2 ? intro : a.description;
    const modified = i === 1 ? '2026-12-22' : null;
    const org = { '@type': 'Organization', name: 'Shazia Dev', url: SITE, logo: `${SITE}/apple-touch-icon.png` };
    const want = {
      description, type: 'article', url, image, alt: a.cover ? a.title : 'Yakin Aplikasimu Aman Sebelum Release?', published: a.published_on, modified, canonical: url, languages: 0, rss: '/artikel/rss.xml',
      data: [{
        '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description, image, datePublished: a.published_on, dateModified: modified ?? a.published_on,
        mainEntityOfPage: url, inLanguage: 'id', author: org, publisher: org,
      }],
    };
    for (const k of Object.keys(want)) if (!same(got[k], want[k])) bad.push(`${a.slug}: ${k} = ${JSON.stringify(got[k])}`);
    if (a.cover) {
      const res = await get(new URL(image).pathname);
      if (!res.ok || res.headers.get('content-type') !== 'image/jpeg') bad.push(`${a.slug}: gambar pratinjau ${res.status} ${res.headers.get('content-type')}`);
    }
  }
  const list = await meta(await openPage('/artikel/'));
  if (list.type !== 'website' || list.canonical !== `${SITE}/artikel/` || list.languages || list.rss !== '/artikel/rss.xml') bad.push(`daftar: ${JSON.stringify(list)}`);
  const home = await meta(await openPage('/'));
  if (home.type !== 'website' || home.published || home.data[0]['@type'] !== 'Organization') bad.push('data beranda berubah');
  return bad;
}, { needsDist: true });

check('rss', async () => {
  const bad = [];
  const page = await openPage('/');
  const res = await get('/artikel/rss.xml');
  if (!res.ok) return [`rss.xml menjawab ${res.status}`];
  const feed = await xml(page, await res.text(), `({
    language: doc.querySelector('channel > language').textContent,
    items: [...doc.querySelectorAll('item')].map((i) => ['title', 'link', 'guid', 'pubDate', 'description'].map((n) => i.querySelector(n).textContent)),
  })`);
  if (feed.error) return [`rss: ${feed.error}`];
  if (feed.language !== 'id') bad.push(`bahasa ${feed.language}`);
  if (feed.items.length !== samples.length) bad.push(`${feed.items.length} artikel`);
  const [a] = samples;
  const url = `${SITE}/artikel/${a.slug}/`;
  if (!same(feed.items[0], [a.title, url, url, 'Fri, 25 Dec 2026 17:00:00 GMT', a.description])) bad.push(JSON.stringify(feed.items[0]));
  if (feed.items[3]?.[4] !== samples[3].description) bad.push(`tanda khusus rusak: ${feed.items[3]?.[4]}`);
  return bad;
}, { needsDist: true });
