// Membaca artikel yang diterbitkan dari Shazydoc, saat build saja.
// Kalau ada satu saja yang gagal, semuanya gagal: situs yang sedang tayang
// lebih baik daripada situs baru yang artikelnya hilang sebagian.
// Token tidak pernah ikut di pesan kesalahan.

export interface RawArticle {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  publishedOn: string;
  /** ISO 8601 */
  updatedAt: string;
  tags: string[];
  /** id gambar */
  cover: string | null;
  /** Gambar masih ditulis img:<id>. */
  markdown: string;
  /** Semua gambar yang harus diunduh, termasuk sampul. */
  images: string[];
}

export interface Loaded {
  articles: RawArticle[];
  images: Map<string, Uint8Array>;
}

export interface Options {
  api?: string;
  token?: string;
  /** Tanpa token: gagal, bukan membangun situs tanpa artikel. */
  required?: boolean;
  wait?: (ms: number) => Promise<void>;
  warn?: (message: string) => void;
}

const API = 'https://shazydoc.cloud/api/content/v1';
const RETRY_AFTER = [2000, 10000];
const TIMEOUT = 15000;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE = /^[0-9a-f]{64}$/;

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export async function fetchArticles({ api = API, token = '', required = false, wait = pause, warn = console.warn }: Options): Promise<Loaded> {
  const key = token.trim();
  if (!key) {
    if (required) throw new Error('SHAZYDOC_TOKEN kosong. Pasang token situs dari Shazydoc sebagai build secret.');
    warn('SHAZYDOC_TOKEN kosong, jadi situs dibangun tanpa artikel.');
    return { articles: [], images: new Map() };
  }
  // fetch() menampilkan isi header yang tidak sah di pesannya.
  if (!/^[\x21-\x7e]+$/.test(key)) throw new Error('SHAZYDOC_TOKEN berisi spasi atau karakter lain yang tidak sah. Salin ulang tokennya.');

  async function get(path: string): Promise<Uint8Array> {
    for (let attempt = 0; ; attempt++) {
      let problem: string;
      let passing = true;
      try {
        // Pengalihan tidak diikuti, supaya token tidak terkirim ke tempat lain.
        const res = await fetch(api + path, { headers: { Authorization: `Bearer ${key}` }, redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT) });
        if (res.status === 200) return new Uint8Array(await res.arrayBuffer());
        problem = `menjawab ${res.status}`;
        passing = res.status === 429 || res.status >= 500;
      } catch (e: any) {
        problem = `tidak bisa dihubungi (${e.cause?.code ?? e.name})`;
      }
      if (!passing || attempt >= RETRY_AFTER.length) throw new Error(`Shazydoc ${problem} untuk ${path}.`);
      await wait(RETRY_AFTER[attempt]);
    }
  }
  async function getJson(path: string): Promise<any> {
    const text = new TextDecoder().decode(await get(path));
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Jawaban Shazydoc untuk ${path} bukan JSON.`);
    }
  }

  const list = (await getJson('/articles'))?.articles;
  if (!Array.isArray(list)) throw new Error('Jawaban Shazydoc tidak dikenal: "articles" bukan daftar.');

  const articles: RawArticle[] = [];
  const images = new Map<string, Uint8Array>();
  for (const { slug } of list.map((a) => a ?? {})) {
    if (typeof slug !== 'string' || !SLUG.test(slug)) throw new Error('Jawaban Shazydoc tidak dikenal: "slug" di daftar artikel tidak sah.');
    if (articles.some((a) => a.slug === slug)) throw new Error(`Jawaban Shazydoc tidak dikenal: "slug" ${slug} muncul dua kali.`);
    articles.push(readArticle(slug, await getJson(`/articles/${slug}`)));
  }
  for (const id of new Set(articles.flatMap((a) => a.images))) images.set(id, await get(`/images/${id}`));
  return { articles, images };
}

function readArticle(slug: string, a: any): RawArticle {
  const need = (ok: boolean, field: string) => {
    if (!ok) throw new Error(`Jawaban Shazydoc tidak dikenal: "${field}" di artikel ${slug}.`);
  };
  need(a?.slug === slug, 'slug');
  need(typeof a.title === 'string' && a.title.trim() !== '', 'title');
  need(typeof a.description === 'string', 'description');
  need(isDay(a.published_on), 'published_on');
  need(typeof a.updated_at === 'string' && !Number.isNaN(Date.parse(a.updated_at)), 'updated_at');
  need(a.tags == null || (Array.isArray(a.tags) && a.tags.every((t: unknown) => typeof t === 'string')), 'tags');
  need(a.cover === null || IMAGE.test(a.cover?.id), 'cover');
  need(typeof a.content_md === 'string', 'content_md');
  need(Array.isArray(a.images) && a.images.every((i: any) => IMAGE.test(i?.id)), 'images');
  const cover: string | null = a.cover?.id ?? null;
  return {
    slug,
    title: a.title.trim(),
    description: a.description.trim(),
    publishedOn: a.published_on,
    updatedAt: a.updated_at,
    tags: a.tags ?? [],
    cover,
    markdown: a.content_md,
    images: [...new Set<string>([...(cover ? [cover] : []), ...a.images.map((i: any) => i.id)])],
  };
}

function isDay(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value);
}
