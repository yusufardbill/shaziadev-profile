# Shazia Dev: katalog produk

Situs statis untuk `shaziadev.id`: katalog semua produk AI Shazia Dev plus halaman detail per produk.

## Jalankan

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # hasil di dist/
npm run preview    # lihat hasil build
```

## Tambah atau ubah produk

Semua isi ada di `src/data/site.ts`. Tambah satu objek di `products`, maka:
- kartunya muncul di katalog, rak produk di hero, "Rilis terbaru", dan footer;
- halaman `/produk/<slug>` dibuat otomatis (hero, sebelum/sesudah, cara kerja, harga, FAQ, produk lain);
- chip filter kategori dan status muncul sendiri kalau ada lebih dari satu jenis.

Produk yang belum rilis (`status: 'segera'`) tidak menampilkan bagian harga. Harga CekServis harus sama dengan `QUOTA_PACKAGES` di `app/config.py` repo CekServis.

Gambar: screenshot di `public/screenshots/<produk>/`, ikon produk di `public/products/`.

## Animasi

- **Pembuka:** logo Shazia Dev tersusun di beranda. Hanya sekali per sesi, bisa dilewati dengan klik. Logonya ada di `src/assets/logo-mark.svg`, dipecah dari `public/favicon.svg` per bagian (kurung, huruf SD, titik).
- **Transisi halaman:** memakai View Transitions bawaan browser. Ikon, nama, dan gambar produk di kartu "terbang" ke halaman detail. Di browser yang belum mendukung, halaman berpindah biasa.
- **Saat scroll:** konten muncul berurutan. Di "Cara kerja", layar HP ikut berganti sesuai langkah.
- Semua animasi mati otomatis kalau pengguna mematikan animasi di HP/OS, dan konten tetap tampil walau JavaScript gagal.

## Deploy: GitHub Pages + domain shaziadev.id

Workflow `.github/workflows/deploy.yml` membangun dan mempublikasikan situs setiap ada push ke `main`.

1. Push repo ini ke GitHub. Untuk akun gratis, repo harus **public**.
2. **Settings > Pages > Build and deployment > Source: GitHub Actions.**
3. **Settings > Pages > Custom domain:** isi `shaziadev.id`, simpan, lalu centang **Enforce HTTPS** setelah sertifikat jadi (biasanya beberapa menit sampai 1 jam). File `public/CNAME` sudah berisi domainnya.
4. Di DNS `shaziadev.id`:
   - `A` record untuk `@` ke `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - (opsional) `AAAA` untuk `@` ke `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` untuk `www` ke `<username-github>.github.io`
   - **Jangan ubah** record `cekservis` (tetap ke VPS).
   - Kalau DNS di Cloudflare, set record di atas ke **DNS only** (awan abu-abu) dulu sampai HTTPS GitHub aktif.
5. (Disarankan) Verifikasi domain di **Settings akun > Pages** supaya domain tidak bisa dipakai repo orang lain.

### Analytics (opsional)

Isi di **Settings > Secrets and variables > Actions > Variables**:
- `PUBLIC_UMAMI_SRC`, mis. `https://umami.shaziadev.id/script.js`
- `PUBLIC_UMAMI_WEBSITE_ID`

Kosong = tidak ada script tracking. Event klik: `lihat-produk`, `pesan-custom`, `cta-<slug>`, `wa-custom`, `wa-tanya`, `usulkan-ide`, dengan properti `from` untuk asal kliknya.

Catatan: situs ini tidak memasang cookie. Jangan tambahkan cookie di domain `.shaziadev.id`, karena CekServis bergantung pada cookie host-only.

## Aset

- `npm run icons`: buat `logo-64/128.png`, `favicon-32.png`, `apple-touch-icon.png` dari `public/favicon.svg`.
- `npm run og`: buat `public/og.png` dari `scripts/og/og.html`.

Keduanya butuh Google Chrome terpasang.

## Mode gelap

Mengikuti pengaturan perangkat pengunjung secara otomatis. Tombol matahari/bulan di header mengganti manual, dan pilihannya disimpan (`localStorage` key `sd-theme`). Token warna gelap ada di blok `:root[data-theme="dark"]` di `src/styles/site.css`. Warna gelap tiap produk ada di `theme.dark` di `site.ts`.

## Desain

Acuan desain dari Google Stitch ada di `design/`: `design-v2.html` (terang) dan `dark-design-v3.html` (gelap). Font Plus Jakarta Sans, hijau `#166534` untuk Shazia Dev. Tiap produk punya warnanya sendiri (`theme` di `site.ts`), yang hanya dipakai di bagian milik produk itu. Semua token ada di `:root` di `src/styles/site.css` (CSS biasa, tanpa Tailwind).
