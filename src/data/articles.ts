// Artikel dari Shazydoc, dimuat sekali per build. Token dan alamatnya dibaca
// dari lingkungan build, jadi tidak ikut ke halaman.
import sharp from 'sharp';
import { articleHtml, excerpt, imageAlt, type Picture } from '../lib/article-html.ts';
import { isOpening, withoutTitle } from '../lib/article-text.ts';
import { fetchArticles, type RawArticle } from '../lib/shazydoc.ts';

export interface Article {
  slug: string;
  /** /artikel/<slug>/ */
  url: string;
  title: string;
  /** Ringkasan yang ditulis pemilik. Kosong kalau yang dikirim Shazydoc hanya salinan awal tulisan. */
  summary: string;
  /** Ringkasan, atau awal tulisan kalau kosong. */
  metaDescription: string;
  /** YYYY-MM-DD */
  date: string;
  /** 26 Desember 2026 */
  day: string;
  /** Hanya kalau diperbarui setelah hari terbitnya. */
  updated: { date: string; day: string } | null;
  cover: Picture | null;
  /** Gambar pembuka yang juga sampulnya. Sudah dikeluarkan dari html, supaya tidak tampil dua kali. */
  opening: (Picture & { alt: string }) | null;
  /** Gambar pratinjau 1200x630, jalur dari akar situs. */
  ogImage: string | null;
  html: string;
  hasDiagram: boolean;
}

const FOLDER = '/artikel/gambar/';
const MAX_WIDTH = 1600;

const { articles: raw, images } = await fetchArticles({
  api: process.env.SHAZYDOC_API || undefined,
  token: process.env.SHAZYDOC_TOKEN,
  required: process.env.SHAZYDOC_REQUIRED === '1',
});

/** Nama berkas di /artikel/gambar/ dan isinya. id gambar adalah hash isinya, jadi namanya aman disimpan lama. */
export const imageFiles = new Map<string, Uint8Array>();
const pictures = new Map<string, Picture>();
const previews = new Map<string, string>();

for (const [id, bytes] of images) {
  const name = id.slice(0, 16);
  try {
    const { format, pages = 1, width, height } = await sharp(bytes).metadata();
    if (pages > 1) {
      // Gambar bergerak dipakai apa adanya: rekaman panjang terlalu besar untuk diolah ulang,
      // dan Shazydoc sudah membatasi berkasnya sampai 2 MB.
      imageFiles.set(`${name}.${format}`, bytes);
      pictures.set(id, { src: `${FOLDER}${name}.${format}`, width, height });
    } else {
      const { data, info } = await sharp(bytes)
        .autoOrient()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
      imageFiles.set(`${name}.webp`, data);
      pictures.set(id, { src: `${FOLDER}${name}.webp`, width: info.width, height: info.height });
    }
    if (raw.some((a) => a.cover === id)) {
      const preview = await sharp(bytes).autoOrient().resize(1200, 630, { fit: 'cover' }).flatten({ background: '#ffffff' }).jpeg({ quality: 85 }).toBuffer();
      imageFiles.set(`${name}-og.jpg`, preview);
      previews.set(id, `${FOLDER}${name}-og.jpg`);
    }
  } catch (e: any) {
    const where = raw.filter((a) => a.images.includes(id)).map((a) => a.slug);
    throw new Error(`Gambar di artikel ${where.join(', ')} tidak bisa dibaca: ${e.message}`);
  }
}

const longDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const day = (date: string) => longDate.format(new Date(`${date}T00:00:00Z`));
/** Hari di Jakarta, YYYY-MM-DD. */
const jakartaDate = (iso: string) => new Date(Date.parse(iso) + 7 * 3600_000).toISOString().slice(0, 10);

const OPENING = /^<p>(<img (?:"[^"]*"|[^">])*>)<\/p>\s*/;

async function toArticle(a: RawArticle): Promise<Article> {
  const markdown = withoutTitle(a.markdown, a.title);
  let html = await articleHtml(markdown, pictures);
  const cover = a.cover ? pictures.get(a.cover)! : null;
  const summary = isOpening(a.description, markdown) ? '' : a.description;
  // Sampul selalu gambar yang ada di tulisan. Kalau letaknya di tengah, biarkan di tempatnya.
  const first = html.match(OPENING);
  let opening: Article['opening'] = null;
  if (cover && first?.[1].includes(` src="${cover.src}"`)) {
    opening = { ...cover, alt: imageAlt(first[1]) };
    html = html.slice(first[0].length);
  }
  const updated = jakartaDate(a.updatedAt);
  return {
    slug: a.slug,
    url: `/artikel/${a.slug}/`,
    title: a.title,
    summary,
    metaDescription: summary || excerpt(html) || a.description || a.title,
    date: a.publishedOn,
    day: day(a.publishedOn),
    updated: updated > a.publishedOn ? { date: updated, day: day(updated) } : null,
    cover,
    opening,
    ogImage: a.cover ? previews.get(a.cover)! : null,
    html,
    hasDiagram: html.includes('<pre class="mermaid"'),
  };
}

export const articles: Article[] = [];
for (const a of raw) articles.push(await toArticle(a));
