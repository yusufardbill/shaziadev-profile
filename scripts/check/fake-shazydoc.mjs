// API konten Shazydoc tiruan untuk pemeriksaan. Bentuk jawabannya mengikuti
// shazydoc/internal/publish/content.go.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import sharp from 'sharp';

export const TOKEN = 'shz_site_uji_rahasia';

const root = new URL('../../', import.meta.url);
const pictures = new Map();
function picture(data, mime) {
  const id = createHash('sha256').update(data).digest('hex');
  pictures.set(id, { data, mime });
  return id;
}
const plain = (width, height, background) => sharp({ create: { width, height, channels: 4, background } });

// Sampulnya potongan gambar beranda, seperti di mockup.
const still = readFileSync(new URL('src/assets/landing/id/still.webp', root));
const { width, height } = await sharp(still).metadata();
const part = (left) => sharp(still).extract({ left: Math.round(width * left), top: 0, width: Math.round(width * 0.4), height }).flatten({ background: '#0b3324' }).png().toBuffer();

export const ids = {
  cover: picture(await part(0.3), 'image/png'),
  cover2: picture(await part(0.6), 'image/png'),
  wide: picture(await plain(2400, 900, '#1f7a4d').png().toBuffer(), 'image/png'),
  small: picture(await plain(300, 200, { r: 31, g: 122, b: 77, alpha: 0.5 }).webp().toBuffer(), 'image/webp'),
  tall: picture(await plain(740, 1600, '#1f7a4d').webp().toBuffer(), 'image/webp'),
  moving: picture(await sharp([await plain(120, 80, 'red').png().toBuffer(), await plain(120, 80, 'blue').png().toBuffer()], { join: { animated: true } }).gif().toBuffer(), 'image/gif'),
  // Rekaman panjang: berkasnya kecil, tapi semua bingkainya bersama melewati batas piksel sharp.
  recording: picture(await longGif(1280, 800, 270), 'image/gif'),
  broken: picture(Buffer.from('bukan gambar'), 'image/png'),
};

/** GIF polos berbingkai banyak, disusun langsung karena sharp menolak membuatnya. */
async function longGif(width, height, frames) {
  const one = await sharp({ create: { width, height, channels: 3, background: '#0b3324' } }).gif().toBuffer();
  // Bingkai = dari blok kendali grafis (21 F9) sampai sebelum penutup (3B).
  const start = one.indexOf(Buffer.from([0x21, 0xf9, 0x04]));
  return Buffer.concat([one.subarray(0, start), ...Array(frames).fill(one.subarray(start, -1)), Buffer.from([0x3b])]);
}

const cells = (value) => `| ${Array(9).fill(value).join(' | ')} |`;

/** Teks uji, terbaru dulu. Tidak pernah ikut ke situs. `use` = gambar yang dipakai isinya. */
export const samples = [
  {
    slug: 'uji-lengkap',
    title: 'Artikel uji dengan semua jenis isi',
    description: 'Ringkasan uji yang ditulis sendiri, cukup panjang untuk dua baris di layar lebar dan HP.',
    published_on: '2026-12-26', updated_at: '2026-12-26T09:00:00Z', tags: ['uji'], cover: ids.cover,
    use: [ids.wide, ids.small, ids.moving],
    // Sampulnya gambar pembuka.
    content_md: `![Papan kode](img:${ids.cover})

Paragraf uji dengan \`kode\` dan **huruf tebal**.

## Diagram

\`\`\`mermaid
flowchart LR
  A[Satu] --> B[Kotak kedua]
  B --> C{Pertanyaan uji?}
  C -- ya --> D[Hasil satu]
  C -- tidak --> E[Hasil dua]
\`\`\`

> [!TIP]
> Kotak tips.

\`\`\`diff
- baris lama
+ baris baru
\`\`\`

| Kolom | Isi |
| --- | --- |
| Satu | \`a_b\` |

> [!WARNING]
> Kotak awas.

- [x] Sudah
- [ ] Belum, dengan **huruf tebal** di tengah

## Bahan uji

Menurut saya begini. Tulisan <b>mentah</b> <script>alert('kalimat')</script> dan [tautan aneh](javascript:alert('tautan')).

<script>alert('blok')</script>

<img src="x" onerror="alert('gambar')">

![Gambar lebar](img:${ids.wide})

![Gambar kecil](img:${ids.small}) ![Gambar bergerak](img:${ids.moving})

${cells('Kolom panjang')}
${cells('---')}
${cells('isi_yang_panjang')}

\`\`\`js
const panjang = '${'x'.repeat(300)}';
\`\`\`

- [ ] Lebar: https://contoh.id/${'alamat-panjang-'.repeat(12)}
`,
  },
  {
    slug: 'uji-diperbarui',
    title: 'Artikel uji saya yang diperbarui',
    description: 'Ringkasan uji yang memuat kata Anda.',
    published_on: '2026-12-20', updated_at: '2026-12-21T17:30:00Z', tags: [], cover: ids.tall, use: [],
    // Tiga diagram: benar, salah tulis, lalu benar dan lebar.
    content_md: `![Layar HP](img:${ids.tall})

Paragraf uji.

\`\`\`mermaid
sequenceDiagram
  Satu->>Dua: kirim
  Dua-->>Satu: diterima
\`\`\`

\`\`\`mermaid
flowchart LR
  A[Rusak --> B
\`\`\`

\`\`\`mermaid
flowchart LR
  A[Langkah satu] --> B[Langkah dua yang panjang] --> C[Langkah tiga] --> D[Langkah empat] --> E[Langkah lima] --> F[Langkah enam yang panjang]
\`\`\`

## Bagian akhir

Penutup.`,
  },
  {
    slug: 'uji-tanpa-sampul',
    title: 'Artikel uji tanpa sampul',
    // Ringkasan dikosongkan: Shazydoc mengisinya dengan awal tulisan, tanpa tanda bagian.
    description: 'Bagian awal Paragraf pertama artikel uji & isinya. Satu Dua',
    published_on: '2026-12-12', updated_at: '2026-12-12T16:00:00Z', tags: [], cover: null, use: [],
    content_md: '## Bagian awal\n\nParagraf pertama **artikel uji** & isinya.\n\n- [x] Satu\n- [ ] Dua',
  },
  {
    slug: 'uji-judul-panjang',
    title: `Judul yang sangat panjang ${'tentang aplikasi yang belum diperiksa '.repeat(4)}`.trim(),
    description: `Ringkasan & "tanda kutip" </script> di https://contoh.id/${'alamatpanjang'.repeat(8)}`,
    published_on: '2026-12-01', updated_at: '2026-12-01T00:00:00Z', tags: [], cover: ids.cover2, use: [],
    // Sampulnya gambar di tengah tulisan.
    content_md: `Isi pendek.

![Papan server](img:${ids.cover2})

Penutup.`,
  },
];

/** fail(path) boleh mengembalikan status untuk membuat satu alamat gagal. */
export async function startFake({ articles = samples, fail = () => undefined } = {}) {
  // Aturan Shazydoc: ringkasan tidak pernah kosong, dan sampul harus gambar yang ada di tulisan.
  for (const a of articles) {
    if (!a.description) throw new Error(`Contoh ${a.slug}: Shazydoc tidak mengirim ringkasan kosong`);
    if (a.cover && !a.content_md.includes(`img:${a.cover})`)) throw new Error(`Contoh ${a.slug}: sampul tidak ada di tulisan`);
  }
  const ref = (id) => ({ id, url: `https://shazydoc.cloud/api/content/v1/images/${id}`, mime: pictures.get(id).mime });
  const head = ({ content_md, use, ...a }) => ({ ...a, cover: a.cover && ref(a.cover) });
  const server = createServer((req, res) => {
    const json = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return json(401, { error: "Send the site's token." });
    const status = fail(req.url);
    if (status) return json(status, { error: 'uji' });
    if (req.url === '/articles') return json(200, { site: 'Uji', articles: articles.map(head) });
    const [, kind, key] = req.url.split('/');
    const article = kind === 'articles' && articles.find((a) => a.slug === key);
    if (article) return json(200, { ...head(article), content_md: article.content_md, images: [...new Set([article.cover, ...article.use])].filter(Boolean).map(ref) });
    if (kind === 'images' && pictures.has(key)) {
      res.writeHead(200, { 'Content-Type': pictures.get(key).mime });
      return res.end(pictures.get(key).data);
    }
    json(404, { error: 'No article is published at this address.' });
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { api: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } };
}
