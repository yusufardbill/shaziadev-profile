import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { fetchArticles, type Options } from '../src/lib/shazydoc.ts';

const TOKEN = 'shz_site_uji_rahasia';
const A = 'a'.repeat(64);
const B = 'b'.repeat(64);

type Reply = { status?: number; json?: unknown; body?: Uint8Array; headers?: Record<string, string>; drop?: boolean };
type Route = Reply | ((nth: number) => Reply);

/** Server lokal dengan jawaban per alamat; mencatat semua permintaan. */
async function serve(t: TestContext, routes: Record<string, Route>) {
  const seen: { path: string; auth?: string }[] = [];
  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const path = req.url!;
    const nth = seen.filter((s) => s.path === path).length;
    seen.push({ path, auth: req.headers.authorization });
    const route = routes[path] ?? { status: 404, json: { error: 'tidak ada' } };
    const r = typeof route === 'function' ? route(nth) : route;
    if (r.drop) return void req.socket.destroy();
    res.writeHead(r.status ?? 200, { 'Content-Type': r.body ? 'image/webp' : 'application/json', ...r.headers });
    res.end(r.body ?? JSON.stringify(r.json ?? {}));
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => new Promise((ok) => { server.closeAllConnections(); server.close(ok); }));
  return { api: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, seen, times: (p: string) => seen.filter((s) => s.path === p).length };
}

const picture = (id: string) => ({ id, url: `https://contoh.id/api/content/v1/images/${id}`, mime: 'image/webp' });
const head = (slug: string, more = {}) => ({
  slug, title: `Judul ${slug}`, description: `Ringkasan ${slug}`, published_on: '2026-12-26', updated_at: '2026-12-26T03:00:00Z', tags: ['satu'], cover: null, ...more,
});
const full = (slug: string, more = {}) => ({ ...head(slug), content_md: `Isi ${slug}`, images: [], ...more });
const list = (...articles: unknown[]) => ({ json: { site: 'Uji', articles } });

async function load(api: string, more: Options = {}) {
  const waits: number[] = [];
  const warnings: string[] = [];
  const run = fetchArticles({ api, token: TOKEN, wait: async (ms) => void waits.push(ms), warn: (m) => void warnings.push(m), ...more });
  return { run, waits, warnings };
}
/** Gagal dengan pesan yang cocok, dan token tidak ikut terbawa. */
async function fails(run: Promise<unknown>, pattern: RegExp) {
  await assert.rejects(run, (e: Error) => {
    assert.match(e.message, pattern);
    for (let x: any = e; x; x = x.cause) assert.ok(!`${x.message}${x.stack}`.includes(TOKEN), 'token ikut di pesan');
    return true;
  });
}

test('dua artikel, urutan API dipertahankan', async (t) => {
  const s = await serve(t, {
    '/articles': list(head('baru', { cover: picture(A) }), head('lama')),
    '/articles/baru': { json: full('baru', { cover: picture(A), images: [picture(A), picture(B)] }) },
    '/articles/lama': { json: full('lama', { tags: null }) },
    [`/images/${A}`]: { body: new Uint8Array([1, 2]) },
    [`/images/${B}`]: { body: new Uint8Array([3]) },
  });
  const { articles, images } = await (await load(s.api)).run;
  assert.deepEqual(articles[0], {
    slug: 'baru', title: 'Judul baru', description: 'Ringkasan baru', publishedOn: '2026-12-26', updatedAt: '2026-12-26T03:00:00Z',
    tags: ['satu'], cover: A, markdown: 'Isi baru', images: [A, B],
  });
  assert.equal(articles[1].slug, 'lama');
  assert.equal(articles[1].cover, null);
  assert.deepEqual(articles[1].tags, []);
  assert.deepEqual([...images.get(A)!], [1, 2]);
  assert.deepEqual([...images.get(B)!], [3]);
  assert.ok(s.seen.every((r) => r.auth === `Bearer ${TOKEN}`));
});

test('sampul yang tidak ada di daftar gambar tetap diunduh', async (t) => {
  const s = await serve(t, {
    '/articles': list(head('x', { cover: picture(A) })), '/articles/x': { json: full('x', { cover: picture(A) }) }, [`/images/${A}`]: { body: new Uint8Array([1]) },
  });
  const { articles, images } = await (await load(s.api)).run;
  assert.deepEqual(articles[0].images, [A]);
  assert.ok(images.has(A));
});

test('gambar yang dipakai dua artikel diunduh sekali', async (t) => {
  const s = await serve(t, {
    '/articles': list(head('x'), head('y')), '/articles/x': { json: full('x', { images: [picture(A)] }) }, '/articles/y': { json: full('y', { images: [picture(A)] }) },
    [`/images/${A}`]: { body: new Uint8Array([1]) },
  });
  await (await load(s.api)).run;
  assert.equal(s.times(`/images/${A}`), 1);
});

test('daftar kosong bukan kegagalan', async (t) => {
  const s = await serve(t, { '/articles': list() });
  const { run, warnings } = await load(s.api);
  assert.deepEqual((await run).articles, []);
  assert.equal(warnings.length, 0);
});

test('token kosong: situs tetap jadi, kecuali kalau wajib', async (t) => {
  const s = await serve(t, { '/articles': list() });
  for (const token of ['', '  \n', undefined]) {
    const { run, warnings } = await load(s.api, { token });
    assert.deepEqual((await run).articles, []);
    assert.equal(warnings.length, 1);
    await assert.rejects((await load(s.api, { token, required: true })).run, /SHAZYDOC_TOKEN/);
  }
  assert.equal(s.seen.length, 0);
});

test('spasi dan baris baru di sekitar token dibuang', async (t) => {
  const s = await serve(t, { '/articles': list() });
  await (await load(s.api, { token: ` ${TOKEN}\n` })).run;
  assert.equal(s.seen[0].auth, `Bearer ${TOKEN}`);
});

for (const status of [401, 403, 404]) test(`${status} langsung gagal`, async (t) => {
  const s = await serve(t, { '/articles': { status, json: { error: 'x' } } });
  await fails((await load(s.api)).run, new RegExp(String(status)));
  assert.equal(s.seen.length, 1);
});

test('gangguan sesaat dicoba lagi', async (t) => {
  const ok = list();
  for (const route of [
    (n: number) => (n < 2 ? { status: 500 } : ok),
    (n: number) => (n < 1 ? { status: 429 } : ok),
    (n: number) => (n < 1 ? { drop: true } : ok),
  ]) {
    const s = await serve(t, { '/articles': route });
    const { run, waits } = await load(s.api);
    assert.deepEqual((await run).articles, []);
    assert.deepEqual(waits, [2000, 10000].slice(0, s.seen.length - 1));
  }
});

test('500 terus berhenti setelah tiga kali', async (t) => {
  const s = await serve(t, { '/articles': { status: 500 } });
  await fails((await load(s.api)).run, /500/);
  assert.equal(s.seen.length, 3);
});

test('koneksi yang terus putus menyebut alamatnya', async (t) => {
  const s = await serve(t, { '/articles': { drop: true } });
  await fails((await load(s.api)).run, /\/articles/);
});

test('satu artikel gagal berarti semuanya gagal', async (t) => {
  const s = await serve(t, { '/articles': list(head('x'), head('y')), '/articles/x': { json: full('x') }, '/articles/y': { status: 500 } });
  await fails((await load(s.api)).run, /500/);
});

test('gambar yang gagal menghentikan semuanya', async (t) => {
  const s = await serve(t, { '/articles': list(head('x')), '/articles/x': { json: full('x', { images: [picture(A)] }) } });
  await fails((await load(s.api)).run, /404/);
});

test('bentuk yang salah ditolak dan disebut', async (t) => {
  const one = (more: object, part = {}) => ({ '/articles': list(head('x', more)), '/articles/x': { json: full('x', { ...more, ...part }) } });
  const cases: [Record<string, Route>, RegExp][] = [
    [{ '/articles': { json: { site: 'Uji' } } }, /articles/],
    [{ '/articles': { json: null } }, /articles/],
    [{ '/articles': list(head('../x')) }, /slug/],
    [{ '/articles': list(head('x'), head('x')), '/articles/x': { json: full('x') } }, /slug/],
    [one({ title: ' ' }), /title/],
    [one({ published_on: '26-12-2026' }), /published_on/],
    [one({ published_on: '2026-13-40' }), /published_on/],
    [one({ updated_at: 'kemarin' }), /updated_at/],
    [one({ cover: { id: 'x' } }), /cover/],
    [one({}, { images: [{ id: '../../x' }] }), /images/],
    [one({}, { content_md: undefined }), /content_md/],
    [one({}, { slug: 'lain' }), /slug/],
  ];
  for (const [routes, pattern] of cases) {
    const s = await serve(t, routes);
    await fails((await load(s.api)).run, pattern);
  }
});

test('jawaban yang bukan JSON ditolak tanpa menampilkan isinya', async (t) => {
  const s = await serve(t, { '/articles': { body: new TextEncoder().encode(`<html>${TOKEN}`) } });
  await fails((await load(s.api)).run, /\/articles/);
});

test('pengalihan tidak diikuti', async (t) => {
  const other = await serve(t, { '/articles': list() });
  const s = await serve(t, { '/articles': { status: 302, headers: { Location: `${other.api}/articles` } } });
  await fails((await load(s.api)).run, /302/);
  assert.equal(other.seen.length, 0);
});

test('token yang salah tempel ditolak tanpa ditampilkan', async (t) => {
  const s = await serve(t, { '/articles': list() });
  await fails((await load(s.api, { token: `${TOKEN}\n${TOKEN}` })).run, /SHAZYDOC_TOKEN/);
  assert.equal(s.seen.length, 0);
});
