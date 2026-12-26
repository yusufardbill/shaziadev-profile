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

Produk yang belum rilis (`status: 'segera'`) tidak menampilkan bagian harga.

Gambar: screenshot di `public/screenshots/<produk>/`, ikon produk di `public/products/`.

## Animasi

- **Pembuka:** logo Shazia Dev tersusun di beranda. Hanya sekali per sesi, bisa dilewati dengan klik. Logonya ada di `src/assets/logo-mark.svg`, dipecah dari `public/favicon.svg` per bagian (kurung, huruf SD, titik).
- **Transisi halaman:** memakai View Transitions bawaan browser. Ikon, nama, dan gambar produk di kartu "terbang" ke halaman detail. Di browser yang belum mendukung, halaman berpindah biasa.
- **Saat scroll:** konten muncul berurutan. Di "Cara kerja", layar HP ikut berganti sesuai langkah.
- Semua animasi mati otomatis kalau pengguna mematikan animasi di HP/OS, dan konten tetap tampil walau JavaScript gagal.

## Deploy: Dokploy (VPS)

Mengikuti pola grup `ucups-playground` di VPS bersama: satu project Dokploy per produk. Jangan ubah project lain di VPS itu. `Dockerfile` membangun Astro, lalu nginx menyajikan `dist/` di port 80.

| Bagian | Nilai |
|---|---|
| Project | `shaziadev`, tag `ucups-playground`, environment `production` |
| Application | `shaziadev-web`, GitHub App `Dokploy-ucup`, repo `yusufardbill/shaziadev-profile`, branch `main` |
| Build type | Dockerfile (`Dockerfile`, context `.`) |
| Domain | `shaziadev.id` dan `www.shaziadev.id`, port `80`, HTTPS Let's Encrypt |
| Auto deploy | Aktif: setiap push ke `main` |

Tidak perlu database, volume, atau env. Cek kesehatan: `GET /healthz`.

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

Kosong = tidak ada script tracking. Event klik: `lihat-produk`, `pesan-custom`, `cta-<slug>`, `wa-custom`, `wa-tanya`, `usulkan-ide`, dengan properti `from` untuk asal kliknya.

Catatan: situs ini tidak memasang cookie. Jangan tambahkan cookie di domain `.shaziadev.id`, karena akan ikut terkirim ke semua subdomain produk.

## Aset

- `npm run icons`: buat `logo-64/128.png`, `favicon-32.png`, `apple-touch-icon.png` dari `public/favicon.svg`.
- `npm run og`: buat `public/og.png` dari `scripts/og/og.html`.

Keduanya butuh Google Chrome terpasang.

## Mode gelap

Mengikuti pengaturan perangkat pengunjung secara otomatis. Tombol matahari/bulan di header mengganti manual, dan pilihannya disimpan (`localStorage` key `sd-theme`). Token warna gelap ada di blok `:root[data-theme="dark"]` di `src/styles/site.css`. Warna gelap tiap produk ada di `theme.dark` di `site.ts`.

## Desain

Acuan desain dari Google Stitch ada di `design/`: `design-v2.html` (terang) dan `dark-design-v3.html` (gelap). Font Plus Jakarta Sans, hijau `#166534` untuk Shazia Dev. Tiap produk punya warnanya sendiri (`theme` di `site.ts`), yang hanya dipakai di bagian milik produk itu. Semua token ada di `:root` di `src/styles/site.css` (CSS biasa, tanpa Tailwind).
