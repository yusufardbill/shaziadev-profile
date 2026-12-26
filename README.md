# Shazia Dev

Situs statis untuk `shaziadev.id`: beranda layanan (pre-launch check, review kode, rawat server) dalam bahasa Indonesia (`/`) dan Inggris (`/en/`), plus satu halaman detail per produk.

## Jalankan

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # hasil di dist/
npm run preview    # lihat hasil build
npm test           # tes logika
npm run check      # build, lalu periksa hasilnya di Google Chrome
npm run contoh     # seperti dev, dengan artikel contoh
```

`npm run check -- anchors flow` menjalankan cek tertentu saja. `npm run check -- --base https://shaziadev.id` memeriksa situs yang sudah tayang, tanpa build.

## Ubah beranda

| Yang diubah | Tempatnya |
|---|---|
| Teks dan pesan WhatsApp, dua bahasa | `src/data/landing.ts` |
| Laporan contoh dan diagramnya | `src/data/report/id.md` dan `en.md` |
| Susunan bagian | `src/components/landing/` |
| Warna, font, ukuran | `src/styles/landing/tokens.css` |

- Teks harus ada di dua bahasa. Kalau satu kurang, build gagal dan menyebut nama teksnya.
- Di laporan, kotak diagram ada di bagian atas berkas (`flow`), dan posisinya ditandai `<!-- alur -->`. Nomor temuan di diagram dan di tabel harus cocok, kalau tidak build gagal.
- Pengunjung disapa "kamu". Kata "saya" dan "Anda" tidak dipakai, dan `npm run check` memeriksanya.
- Tautan langsung: `/#check`, `/#laporan`, `/#paket`, `/#produk`. Tautan lama `/#jasa-custom` mendarat di `#paket`.

Gambar papan di layar pertama (`src/assets/landing/`) dibuat dari HTML dan Blender. Cara membuatnya ulang ada di `design/landing-v3/README.md`. Setelah itu jalankan `npm run og`.

## Artikel

Artikel ditulis di [Shazydoc](https://shazydoc.cloud), bukan di repo ini. Di catatannya, pilih **Publish to site…**. Shazydoc lalu meminta Dokploy membangun ulang situs, dan artikelnya muncul di `/artikel/`, di beranda (tiga terbaru), di sitemap, dan di RSS. Memperbarui dan menarik artikel juga dari sana.

- Hanya ada di sisi Indonesia. Selama belum ada artikel, menu, bagian beranda, dan `/artikel/` tidak dibuat.
- **Judul** jadi judul di Google, dan **ringkasan** jadi deskripsinya. Tanpa ringkasan, dipakai paragraf pertamanya. Tanpa sampul, pratinjau tautannya memakai gambar beranda.
- Sampul yang juga gambar pembuka tampil besar di atas tulisan. Kalau letaknya di tengah, gambarnya tetap di tengah dan hanya dipakai di daftar dan pratinjau.
- HTML mentah tampil sebagai tulisan, sama seperti di Shazydoc.
- Untuk menautkan artikel lain, pakai alamat lengkapnya (`https://shaziadev.id/artikel/...`). Tautan antarcatatan Shazydoc menjadi teks biasa.
- Di Mac, `npm run dev` dan `npm run build` jalan tanpa artikel, dengan peringatan. `npm run contoh` memakai artikel contoh dari `scripts/check/fake-shazydoc.mjs`.

Kodenya: `src/lib/shazydoc.ts` (mengambil), `src/lib/article-html.ts` (Markdown ke HTML), `src/data/articles.ts` (artikel siap pakai).

### Setelan sekali saja

1. **Shazydoc:** menu akun, **Sites**, **Add a site**, lalu salin tokennya. Token hanya tampil sekali.
2. **Dokploy**, aplikasi `shaziadev-web`: tambahkan **build secret** `SHAZYDOC_TOKEN=<token>`, dan nyalakan **Clean cache**. Tanpa Clean cache, Docker memakai ulang hasil build lama dan artikel baru tidak ikut.
3. **Dokploy**, tab **Deployments**: salin alamat webhook ke setelan situs di Shazydoc, dengan branch `main`.

### Kalau build gagal

Situs yang sedang tayang tidak diganti. Alasannya ada di log Dokploy:

| Pesan | Artinya |
|---|---|
| `SHAZYDOC_TOKEN kosong` | Build secret belum dipasang |
| `Shazydoc menjawab 401` | Token salah atau sudah diganti |
| `Shazydoc menjawab 403` | Paket Shazydoc tidak lagi mencakup penerbitan |
| `menjawab 429`, `menjawab 5…`, `tidak bisa dihubungi` | Shazydoc sedang terganggu, sudah dicoba tiga kali. Deploy ulang nanti |
| `Gambar di artikel … tidak bisa dibaca` | Berkas gambarnya rusak. Ganti gambarnya di catatan, lalu terbitkan lagi |
| `Jawaban Shazydoc tidak dikenal` | Bentuk API-nya berubah. Sesuaikan `src/lib/shazydoc.ts` |

## Tambah atau ubah produk

Semua isi ada di `src/data/site.ts`. Tambah satu objek di `products`, maka:
- produknya muncul di beranda (teks dan gambarnya dari `landing`) dan di footer;
- halaman `/produk/<slug>` dibuat otomatis (hero, sebelum/sesudah, cara kerja, harga, FAQ, produk lain).

Halaman produk baru ada versi Indonesianya, jadi beranda Inggris langsung menuju aplikasinya.

Gambar: screenshot di `public/screenshots/<produk>/`, ikon produk di `public/products/`.

## Animasi

- **Papan di layar pertama** (`src/scripts/boards.ts`, three.js): satu aplikasi terpisah jadi empat lapisan, lalu diperiksa. Dimuat setelah halaman tampil.
- **Gambar diam** menggantikan papan kalau gerak dikurangi, hemat data atau jaringan 3G ke bawah, 3D tidak tersedia, JavaScript mati, atau animasinya belum siap dalam 4 detik.
- **Alur pesanan** (`src/scripts/flow-player.ts`): jalan saat diagramnya masuk layar dan lewat tombol putar ulang.
- **Halaman produk** (`src/scripts/ui.ts`): konten muncul saat di-scroll, dan layar HP di "Cara kerja" berganti sesuai langkah. Pindah antarhalaman produk memakai View Transitions bawaan browser.
- Semua animasi mati kalau pengguna mematikan gerak di HP/OS, dan konten tetap tampil walau JavaScript gagal.

## Deploy: Dokploy (VPS)

Mengikuti pola grup `ucups-playground` di VPS bersama: satu project Dokploy per produk. Jangan ubah project lain di VPS itu. `Dockerfile` membangun Astro, lalu nginx menyajikan `dist/` di port 80.

| Bagian | Nilai |
|---|---|
| Project | `shaziadev`, tag `ucups-playground`, environment `production` |
| Application | `shaziadev-web`, GitHub App `Dokploy-ucup`, repo `yusufardbill/shaziadev-profile`, branch `main` |
| Build type | Dockerfile (`Dockerfile`, context `.`) |
| Domain | `shaziadev.id` dan `www.shaziadev.id`, port `80`, HTTPS Let's Encrypt |
| Auto deploy | Aktif: setiap push ke `main` |

Tidak perlu database atau volume. Satu build secret wajib ada: `SHAZYDOC_TOKEN` (lihat [Artikel](#artikel)). Cek kesehatan: `GET /healthz`.

### Pindah dari GitHub Pages

1. Beri GitHub App `Dokploy-ucup` akses ke repo, buat project dan application seperti tabel di atas, lalu **Deploy**.
2. Tambahkan kedua domain dulu **tanpa HTTPS**, lalu uji sebelum DNS dipindah:
   `curl -I -H 'Host: shaziadev.id' http://<IP VPS>/` harus `200` dengan `server: nginx`.
3. Di DNS (Rumahweb): hapus 4 record `A` GitHub untuk `@`, ganti dengan satu `A` ke IP VPS (sama dengan `toolbox`). Hapus `CNAME` `www`, ganti dengan `A` ke IP yang sama. **Jangan ubah** record subdomain lain.
4. Setelah `dig +short shaziadev.id` hanya menampilkan IP VPS, aktifkan **HTTPS + Let's Encrypt** di kedua domain. HTTPS akan bermasalah sebentar sampai sertifikat terbit.
5. Setelah situs stabil, matikan GitHub Pages, lalu hapus `.github/workflows/deploy.yml` dan `public/CNAME`.

Rollback deploy: redeploy commit sebelumnya dari tab *Deployments*, atau `git revert` lalu push.

### Analytics (opsional)

Isi sebagai **Build Args** di Dokploy (nilainya dipakai saat build, bukan saat jalan):
- `PUBLIC_UMAMI_SRC`, mis. `https://umami.shaziadev.id/script.js`
- `PUBLIC_UMAMI_WEBSITE_ID`

Kosong = tidak ada script tracking. Event klik di halaman produk: `cta-<slug>`, `wa-custom`, `wa-tanya`, `usulkan-ide`, dengan properti `from` untuk asal kliknya.

Catatan: situs ini tidak memasang cookie. Jangan tambahkan cookie di domain `.shaziadev.id`, karena akan ikut terkirim ke semua subdomain produk.

## Aset

- `npm run icons`: buat `logo-64/128.png`, `favicon-32.png`, `apple-touch-icon.png` dari `public/favicon.svg`.
- `npm run og`: buat `public/og.png` dan `og-en.png` dari `scripts/og/og.html`, dengan judul dari `landing.ts`.

Keduanya butuh Google Chrome terpasang.

## Mode gelap

Hanya di halaman produk. Mengikuti pengaturan perangkat pengunjung, dan tombol matahari/bulan di header menggantinya manual (`localStorage` key `sd-theme`). Token warna gelap ada di blok `:root[data-theme="dark"]` di `src/styles/site.css`, warna gelap tiap produk di `theme.dark` di `site.ts`. Beranda punya satu tampilan saja.

## Desain

- **Beranda:** acuannya `design/landing-v3/` dan `docs/superpowers/specs/2026-12-26-landing-v3-design.md`. Font Rethink Sans dan Spline Sans Mono dari situs sendiri, hijau logo `#10442f`. Gayanya di `src/styles/landing/`, hanya dimuat oleh `src/layouts/Landing.astro`.
- **Artikel:** acuannya mockup di `design/artikel/`, hanya di komputer pemilik (diabaikan git). Gayanya sama dengan beranda, di `src/styles/landing/article.css`.
- **Halaman produk:** acuannya dari Google Stitch, `design/design-v2.html` (terang) dan `design/dark-design-v3.html` (gelap). Font Plus Jakarta Sans, hijau `#166534`. Tiap produk punya warnanya sendiri (`theme` di `site.ts`). Gayanya di `src/styles/site.css`.
