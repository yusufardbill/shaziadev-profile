# Rancangan artikel shaziadev.id dari Shazydoc

Tanggal: 26 Desember 2026. Status: disetujui pemilik, 26 Desember 2026, setelah melihat mockup.
Acuan tampilan: `design/artikel/`, hanya di komputer pemilik (diabaikan git).
Pasangannya di sisi Shazydoc sudah jadi dan tayang: `shazydoc/docs/superpowers/specs/2026-12-26-publish-to-site-design.md`.

Tanda **(usul)** berarti keputusan perancang yang belum dibahas langsung dengan pemilik.

## 1. Tujuan

Pemilik menulis di Shazydoc, memilih **Publish to site…**, dan artikelnya muncul di shaziadev.id tanpa menyentuh kode situs. Calon klien yang datang dari Threads atau Google bisa melihat cara kerja Shazia Dev sebelum meminta pre-launch check **(usul, tujuan ini tebakan perancang)**.

**Berhasil kalau:**
- Setelah setelan awal, menerbitkan, memperbarui, dan menarik artikel hanya dilakukan dari Shazydoc.
- Artikel yang ditautkan di Threads menampilkan judul dan gambarnya sendiri.
- Situs tetap bisa dibuka saat Shazydoc mati.

**Gagal kalau:**
- Artikel hilang dari situs karena token salah, paket habis, atau Shazydoc sedang error.
- Token Shazydoc terbaca di halaman, di kode, atau di image Docker.

## 2. Lingkup

**Masuk:** halaman daftar, halaman artikel, tiga artikel terbaru di beranda Indonesia, menu, sitemap, RSS, dan panduan setelan di README.

**Tidak masuk:** artikel berbahasa Inggris (keputusan pemilik: Indonesia dulu), komentar, pencarian, halaman per tag, jadwal terbit, dan perubahan apa pun di repo Shazydoc.

## 3. Cara yang dipertimbangkan

| Cara | Untung | Rugi |
|---|---|---|
| **Astro membaca API sendiri saat build (dipilih)** | Halaman jadi HTML biasa, tidak ada berkas perantara, gambar diperkecil dan diberi nama hash seperti gambar lain | Kodenya khusus Astro |
| Script `prebuild` dari panduan Shazydoc | Sudah jadi dan teruji | Menulis berkas ke `src/` dan `public/` yang harus diabaikan git dan dibersihkan, gambar tidak diperkecil |
| Dibaca browser pengunjung | Artikel langsung muncul | Token terbaca siapa saja, dan API-nya memang menolak cara ini |

## 4. Alur

1. Pemilik menerbitkan catatan di Shazydoc.
2. Shazydoc memanggil deploy hook Dokploy.
3. Dokploy membangun situs. Build mengambil `GET /articles`, lalu isi dan gambar tiap artikel, dengan token situs.
4. Situs baru tayang. Halaman boleh tersimpan di browser sampai 10 menit, sama seperti sekarang.

**Token:**
- Nama variabelnya `SHAZYDOC_TOKEN`. Di Docker dipasang sebagai build secret, bukan build argument, supaya tidak tersimpan di riwayat image **(usul)**.
- Build di Docker wajib punya token. Kalau kosong, build gagal dengan pesan yang jelas.
- Di luar Docker (Mac dan GitHub Pages), token boleh kosong. Situs tetap jadi tanpa artikel, dan build menulis peringatan **(usul)**.

**Kegagalan:** jawaban selain 200, jawaban yang bentuknya tidak dikenal, atau gambar yang gagal diunduh membuat build gagal dan menyebut penyebabnya tanpa menampilkan token. Dokploy lalu mempertahankan situs yang sedang tayang. Gangguan sesaat (jaringan putus, 429, atau 5xx) dicoba lagi dua kali sebelum gagal **(usul)**.

**Daftar kosong yang sah** (200 tanpa artikel) bukan kegagalan: menu dan bagian artikel tidak ditampilkan, dan `/artikel/` menjawab 404 **(usul)**.

## 5. Halaman

### Daftar, `/artikel/`

Judul "Artikel". Terbaru di atas. Bentuknya baris ke bawah, bukan kotak sejajar. Tiap baris berisi judul, ringkasan kalau ada, tanggal ("26 Desember 2026"), dan gambar sampul kalau ada. Semua artikel ada di satu halaman; batasnya 500 dari Shazydoc.

### Artikel, `/artikel/<alamat>/`

- Judul, tanggal terbit, gambar sampul kalau ada, isi, lalu tautan "Semua artikel". Shazydoc hanya menerima sampul yang sudah ada di tulisan, jadi sampul tampil besar di atas hanya kalau ia gambar pembukanya. Kalau letaknya di tengah, gambarnya tetap di sana dan tidak tampil dua kali.
- Kalau artikel diperbarui di hari lain, tampil "Diperbarui 28 Desember 2026" **(usul)**.
- Ditutup dengan ajakan yang sama seperti beranda: "Aplikasimu mau release kapan?" dan tombol "Minta pre-launch check".
- Gaya sama dengan beranda: hijau logo, Rethink Sans, Spline Sans Mono untuk kode. Lebar teks dibatasi supaya enak dibaca, sekitar 65 sampai 75 huruf per baris.
- Header dan footer sama dengan beranda, tanpa pilihan `ID / EN`, karena artikel hanya ada dalam bahasa Indonesia.

### Isi yang didukung

| Di Shazydoc | Di situs |
|---|---|
| Judul bagian, daftar, tautan, kutipan, gambar | Tampil biasa. Judul bagian bisa ditautkan |
| Tabel | Bisa digeser sendiri di HP, halamannya tidak ikut bergeser |
| Checklist | Kotak centang yang tidak bisa diubah |
| Kode | Berwarna sesuai bahasa. Blok `diff` memakai merah dan hijau seperti di laporan contoh |
| Kotak catatan (`> [!NOTE]`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`) | Kotak berlabel Catatan, Tips, Penting, Awas, dan Bahaya **(usul)** |
| Diagram Mermaid | Digambar di browser. Kode Mermaid hanya diunduh di artikel yang punya diagram. Kalau gagal atau tanpa JavaScript, kode diagramnya tampil sebagai teks |
| HTML mentah | Tampil sebagai teks, tidak dijalankan |
| Tautan `javascript:` dan sejenisnya | Tampil sebagai teks biasa |

Diagram harus dicek juga dengan "kurangi gerak" menyala: aturan `transition-duration` di `base.css` membuat Mermaid salah mengukur kotak (ditemukan saat membuat mockup). Gantinya `transition: none`.

HTML mentah perlu penanganan khusus: uji coba 26 Desember 2026 menunjukkan perender Markdown bawaan Astro meloloskannya apa adanya.

### Beranda Indonesia

Bagian "Tulisan terbaru" berisi paling banyak tiga artikel, setelah produk dan sebelum ajakan penutup, dengan tautan "Semua artikel". Beranda Inggris tidak menampilkannya.

### Menu

- Header beranda Indonesia dan halaman artikel mendapat "Artikel". Di HP disembunyikan karena tempatnya tidak cukup **(usul)**.
- Footer beranda Indonesia, halaman artikel, dan halaman produk mendapat "Artikel".

Menu dan bagian ini hanya ada kalau minimal satu artikel sudah terbit.

## 6. Google, Threads, dan RSS

- Tiap artikel punya judul, deskripsi, alamat kanonis, dan data terstruktur `Article` dengan tanggal terbit dan penerbit Shazia Dev.
- Gambar pratinjau memakai sampul artikel, dipotong ke 1200x630. Tanpa sampul, memakai gambar pratinjau beranda **(usul)**.
- Ringkasan yang dikosongkan diisi Shazydoc dengan 160 huruf pertama tulisan, sering terpotong di tengah kata. Itu dikenali dan tidak ditampilkan; deskripsi untuk Google diambil dari paragraf pertama.
- `/sitemap.xml` memuat beranda dua bahasa, halaman produk, dan artikel. `/robots.txt` menunjuk ke sana.
- `/artikel/rss.xml` memuat judul, ringkasan, tanggal, dan tautan. Tidak dibuat kalau belum ada artikel.

## 7. Aturan kata

Tulisan situs (menu, label, ajakan) mengikuti aturan beranda: "kamu", tanpa "saya" dan "Anda". **Isi artikel bebas**, karena itu tulisan pemilik sendiri. Pemeriksaan kata melewati judul, ringkasan, dan isi artikel **(usul)**.

## 8. Batasan teknis

- Satu paket baru: `mermaid`. Dua paket yang sudah ikut terpasang lewat Astro (perender Markdown dan `sharp`) ditulis juga di `package.json`. Sitemap dan RSS ditulis sendiri karena isinya pendek.
- Beranda tidak bertambah JavaScript. Batas 150 KB tetap berlaku.
- Tidak ada cookie. Medama terpasang juga di halaman artikel.
- Halaman produk dan beranda Inggris tidak berubah selain footer produk.
- Situs hanya membaca dari Shazydoc.

## 9. Yang diperiksa sebelum tayang

Memakai API tiruan di Mac yang bentuk jawabannya disalin dari kode Shazydoc:

1. Semua jenis isi di bagian 5 tampil benar di layar 390 dan 1440, tanpa bisa digeser ke samping.
2. HTML mentah dan tautan berbahaya tidak jalan.
3. Jawaban 401, 403, 404, 429, 500, bentuk yang salah, dan gambar gagal: build berhenti dan token tidak muncul di pesannya.
4. Gangguan sesaat yang pulih: build berhasil.
5. Nol artikel: tidak ada menu, bagian beranda, sitemap artikel, atau RSS.
6. Artikel yang ditarik atau diganti alamatnya hilang dari situs di build berikutnya.
7. Token tidak ada di `dist/`.
8. Semua pemeriksaan beranda yang sudah ada tetap lolos.

Setelah tayang: satu artikel asli diterbitkan, diperbarui, lalu dibuka dari HP.

## 10. Setelan sekali saja, oleh pemilik

1. Shazydoc: menu akun, **Sites**, **Add a site**, lalu salin token. Tokennya hanya tampil sekali.
2. Dokploy, aplikasi `shaziadev-web`: tambahkan token sebagai build secret `SHAZYDOC_TOKEN`, dan nyalakan **Clean cache**. Tanpa itu Docker memakai ulang hasil build lama yang berisi artikel lama.
3. Dokploy, tab **Deployments**: salin alamat webhook ke setelan situs di Shazydoc, dengan branch `main`.

Langkah 1 dan 2 harus selesai **sebelum** kode ini digabung ke `main`, karena build di Docker wajib punya token. Token tidak perlu dikirim lewat obrolan.

## 11. Yang diserahkan ke pembuat

- Tata letak persis daftar artikel dan bagian di beranda, selama mengikuti gaya beranda.
- Warna kode dan warna diagram, selama kontrasnya cukup.
- Cara menetralkan HTML mentah, selama pemeriksaan nomor 2 lolos.
