# Rancangan landing page shaziadev.id v3

Tanggal: 26 Desember 2026. Status: disetujui pemilik, 26 Desember 2026.
Acuan tampilan: mockup di `design/landing-v3/`. Kalau dokumen ini dan mockup berbeda, dokumen ini yang berlaku.

Tanda **(usul)** berarti keputusan perancang yang belum dibahas langsung dengan pemilik. Sisanya sudah disetujui dalam obrolan.

## 1. Tujuan

Beranda yang sekarang terasa standar, seperti buatan AI, dan kurang berwarna. Isinya juga belum menjual layanan baru.

Beranda baru harus membuat pengunjung berpikir "aplikasiku mungkin belum aman, dan orang ini paham cara mengeceknya", lalu membuka WhatsApp.

**Berhasil kalau:**
- Balasan di Threads bisa langsung menautkan `shaziadev.id/#check` dan `shaziadev.id/#paket`, dan keduanya mendarat di bagian yang tepat.
- Pesan WhatsApp yang masuk sudah menyebut layanan yang ditanyakan.
- Pemilik merasa halamannya profesional dan tidak seperti templat.

**Harus dihindari:**
- Dunia 3D, maskot Shazy, atau animasi yang menunda orang membaca.
- Temuan tentang produk milik sendiri.
- Angka, testimoni, atau nama klien karangan.
- Harga di halaman. Harga dan nego lewat WhatsApp.
- Kata "saya" dan "Anda". Pengunjung disapa "kamu" atau "-mu".

## 2. Lingkup

**Masuk:**
- Beranda baru dalam bahasa Indonesia (`/`) dan Inggris (`/en/`).
- Tautan dan sapaan di halaman produk disesuaikan (bagian 9).
- Gambar pratinjau tautan (`og.png`) baru, satu per bahasa, berisi judul dan gambar empat papan. Halaman produk memakai yang Indonesia.

**Tidak masuk (usul):**
- Desain ulang halaman `/produk/...`. Tampilan, font, dan mode gelapnya tetap.
- Halaman produk versi Inggris.
- Formulir kontak, blog, halaman 404, dan pencatat klik baru.

**Hilang dari beranda (usul):** jasa solusi AI custom, "Usulkan ide", rak produk, filter katalog, "Rilis terbaru", "Cara kami meluncurkan produk", dan animasi pembuka logo. Alasannya, permintaan awal adalah fokus tajam pada layanan pra-rilis dan server.

## 3. Pilihan yang dipertimbangkan

### Bentuk halaman
| Pilihan | Untung | Rugi |
|---|---|---|
| Dunia isekai 3D | Paling diingat | Sudah dicoba sebagai prototipe dan dinilai tidak profesional |
| Halaman biasa tanpa 3D | Paling ringan | Mudah jatuh lagi ke tampilan standar |
| **Halaman biasa dengan satu objek 3D (dipilih pemilik)** | Profesional, tetap punya satu hal yang diingat | Perlu gambar cadangan untuk perangkat lemah |

### Cara menjalankan animasi papan
| Pilihan | Untung | Rugi |
|---|---|---|
| **3D langsung di browser dengan three.js, gambar Blender sebagai cadangan (usul)** | Sudah jalan di mockup, tajam di semua ukuran, nama papan bisa diterjemahkan, bereaksi pada kursor | Menambah sekitar 137 KB kode terkompresi |
| Video hasil Blender | Cahaya paling realistis | Perlu empat video (dua bahasa, dua bentuk layar), latar transparan sulit di Safari, tidak interaktif |
| CSS 3D | Paling ringan | Bayangan dan bentuk server terlihat palsu |

### Dua bahasa
| Pilihan | Untung | Rugi |
|---|---|---|
| **Dua halaman statis, `/` dan `/en/` (usul)** | Bisa ditautkan dan ditemukan Google per bahasa, jalan tanpa JavaScript | Teks harus dijaga di dua bahasa |
| Satu halaman yang teksnya diganti script | Satu alamat | Versi Inggris sulit ditemukan Google, sempat berkedip |

## 4. Susunan beranda

1. **Layar pertama**: judul, satu kalimat, dua aksi, dan empat papan bergerak.
2. **`#check` Kenapa perlu dicek**: tabel tiga baris, "waktu kamu coba" dibanding "waktu orang iseng coba".
3. **Empat lapisan yang dicek**: Tampilan, Kode, Database, Server.
4. **Sejauh apa pengecekannya**: dari luar, dari dalam, dicoba langsung, lalu batasannya.
5. **`#laporan` Contoh laporan**: dokumen Markdown lengkap dengan tabel dan diagram alur.
6. **`#paket` Tiga layanan**: masing-masing dengan tombol WhatsApp sendiri.
7. **`#produk`**: Shazydoc, LatihSKD, Toolbox.
8. **Penutup**: satu pertanyaan dan satu tombol.
9. **Footer (usul)**: Shazia Dev, nomor WhatsApp, tautan tiga produk, dan pilihan bahasa. Belum ada di mockup.

Nama tujuan (`#check`, `#laporan`, `#paket`, `#produk`) sama di kedua bahasa. Tautan lama `/#jasa-custom` mendarat di bagian paket **(usul)**.

Header berisi logo, Check, Laporan, Paket, Produk, dan pilihan `ID / EN`. "Laporan" disembunyikan di layar kecil. Header tidak menempel saat digulir.

## 5. Isi layanan

Ini janji ke calon klien, jadi jangan ditambah atau dikurangi tanpa persetujuan pemilik.

| Layanan | Isi |
|---|---|
| **Pre-launch check** | Empat lapisan dicek, kode dibaca, celah diuji di staging, laporan lengkap dengan cara memperbaikinya, cek ulang satu kali setelah diperbaiki |
| **Review kode dan keamanan dasar** | Untuk aplikasi yang sudah jalan: login, hak akses, pembayaran, dan kunci rahasia dibaca, lalu temuannya ditulis dalam laporan |
| **Setup dan rawat server** | Dari server kosong sampai online dengan HTTPS, lanjut cadangan data, pembaruan, dan pemantauan rutin |

Batasan yang selalu tampil: server tidak dibanjiri, data tidak diubah, data pelanggan asli tidak disentuh, dan ini pengecekan dasar, bukan sertifikasi keamanan.

## 6. Teks dua bahasa

Teks Indonesia sudah dilihat pemilik di mockup. Teks Inggris adalah **(usul)**.

### Layar pertama dan menu
| Bagian | Indonesia | Inggris |
|---|---|---|
| Menu | Check, Laporan, Paket, Produk | Check, Report, Services, Products |
| Judul | Yakin Aplikasimu Aman Sebelum Release? | Sure Your App Is Safe Before Release? |
| Kalimat | Atau mau dibantu check oleh Senior Software Engineer? | Or want a Senior Software Engineer to check it? |
| Tombol | Minta pre-launch check | Request a pre-launch check |
| Tautan | Lihat contoh laporan | See a sample report |
| Papan | Tampilan, Kode, Database, Server | Interface, Code, Database, Server |

### Kenapa perlu dicek
| Indonesia | Inggris |
|---|---|
| Jalan lancar belum tentu aman. | Running fine doesn't mean safe. |
| Waktu kamu coba | When you try it |
| Waktu orang iseng coba | When someone pokes at it |
| Login berhasil. | Login works. |
| Ganti satu angka di alamatnya, pesanan orang lain ikut terbuka. | Change one number in the address and someone else's order opens. |
| Pembayaran masuk. | Payment goes through. |
| Kirim kabar lunas palsu, barang tetap dikirim. | Send a fake "paid" notice and the goods still ship. |
| Data tersimpan. | Data is saved. |
| Server rusak sekali, cadangannya ternyata tidak bisa dipulihkan. | The server fails once, and the backup can't be restored. |

### Empat lapisan
| Lapisan | Indonesia | Inggris |
|---|---|---|
| Judul | Empat lapisan yang dicek | Four layers get checked |
| Tampilan | Form dan pesan error; Kecepatan di HP; Data yang ikut terkirim ke browser | Forms and error messages; Speed on phones; Data that leaks to the browser |
| Kode | Login dan hak akses; Alur pembayaran; Kunci rahasia dan paket usang | Login and permissions; Payment flow; Secret keys and outdated packages |
| Database | Akses dari luar; Penyimpanan data pribadi; Cadangan dan pemulihannya | Outside access; How personal data is stored; Backups and restoring them |
| Server | HTTPS dan port terbuka; Pembaruan sistem; Log dan pemantauan | HTTPS and open ports; System updates; Logs and monitoring |

### Sejauh apa pengecekannya
| Indonesia | Inggris |
|---|---|
| Sejauh apa pengecekannya? | How deep does the check go? |
| **Dari luar.** Aplikasimu dibuka seperti pengunjung biasa, lalu semua yang terlihat dicatat. | **From outside.** Your app is opened like any visitor would, and everything visible is noted. |
| **Dari dalam.** Kodenya dibaca, terutama login, pembayaran, dan data pelanggan. | **From inside.** The code is read, above all login, payments, and customer data. |
| **Dicoba langsung.** Celahnya diuji di staging dengan akun percobaan. | **Tested for real.** Weak spots are tried on staging with test accounts. |
| Servermu tidak dibanjiri, datamu tidak diubah, dan data pelanggan asli tidak disentuh. Ini pengecekan dasar, bukan sertifikasi keamanan. | Your server isn't flooded, your data isn't changed, and real customer data isn't touched. This is a basic check, not a security certification. |

### Paket, produk, penutup
| Indonesia | Inggris |
|---|---|
| Laporan yang kamu terima | The report you get |
| Aplikasi dan temuan di bawah ini contoh, bukan milik klien. | The app and findings below are examples, not a client's. |
| Putar ulang alurnya | Replay the flow |
| Tiga cara dibantu | Three ways to get help |
| Harga menyesuaikan ukuran aplikasimu, dan bisa dinego lewat WhatsApp. | The price depends on the size of your app, and you can negotiate it on WhatsApp. |
| **Pre-launch check.** Untuk aplikasi yang sebentar lagi release. | **Pre-launch check.** For apps about to be released. |
| Empat lapisan dicek; Kode dibaca; Celah diuji di staging; Laporan lengkap dengan cara memperbaikinya; Cek ulang satu kali setelah diperbaiki | Four layers checked; Code read; Weak spots tested on staging; A full report with how to fix each one; One re-check after the fixes |
| Tanya harga pre-launch check | Ask the pre-launch check price |
| **Review kode dan keamanan dasar.** Untuk aplikasi yang sudah jalan. Login, hak akses, pembayaran, dan kunci rahasia dibaca, lalu temuannya ditulis dalam laporan. | **Code and basic security review.** For apps already running. Login, permissions, payments, and secret keys are read, and the findings go into a report. |
| Tanya harga review | Ask the review price |
| **Setup dan rawat server.** Dari server kosong sampai aplikasimu online dengan HTTPS. Lanjut dengan cadangan data, pembaruan, dan pemantauan rutin. | **Server setup and care.** From an empty server to your app online with HTTPS. Then regular backups, updates, and monitoring. |
| Tanya harga server | Ask the server price |
| Yang sudah release dari Shazia Dev | Already released by Shazia Dev |
| Catatan Markdown yang bisa dibaca dan ditulis AI. / Buka Shazydoc | Markdown notes that AI can read and write. / Open Shazydoc |
| Latihan SKD CPNS di HP, tanpa daftar. / Buka LatihSKD | Practice for Indonesia's civil service exam on your phone, no sign-up. / Open LatihSKD |
| Tool kecil untuk kerja harian UMKM dan kreator. / Buka Toolbox | Small tools for the daily work of small businesses and creators. / Open Toolbox |
| Aplikasimu mau release kapan? | When does your app release? |

### Pesan WhatsApp (nomor dari `WA_NUMBER` di `src/data/site.ts`)
| Tombol | Indonesia | Inggris |
|---|---|---|
| Minta check | Halo Shazia Dev, mau minta pre-launch check. | Hi Shazia Dev, I'd like a pre-launch check. |
| Harga check | Halo Shazia Dev, mau tanya harga pre-launch check. | Hi Shazia Dev, what does a pre-launch check cost? |
| Harga review | Halo Shazia Dev, mau tanya harga review kode dan keamanan. | Hi Shazia Dev, what does a code and security review cost? |
| Harga server | Halo Shazia Dev, mau tanya harga setup dan rawat server. | Hi Shazia Dev, what does server setup and care cost? |

### Judul dan deskripsi untuk Google
| | Indonesia | Inggris |
|---|---|---|
| Judul | Shazia Dev: pre-launch check untuk aplikasimu | Shazia Dev: pre-launch check for your app |
| Deskripsi | Aplikasimu diperiksa Senior Software Engineer sebelum release, dari tampilan sampai server. | A Senior Software Engineer checks your app before release, from interface to server. |

## 7. Contoh laporan

- Isi Indonesia persis seperti `design/landing-v3/laporan-contoh.md`: aplikasi karangan "Kedai Contoh", lima temuan T1 sampai T5, diagram alur, potongan perbaikan T1, dan daftar sebelum release.
- Versi Inggris menerjemahkan seluruh isinya. Nama aplikasinya "Sample Cafe" dan nama berkas yang tampil `sample-report.md` **(usul)**.
- Laporan disimpan sebagai berkas Markdown per bahasa dan diubah menjadi HTML saat build. Tidak ada yang dirender di browser.
- Node diagram, urutan alur, dan nomor temuannya ditulis di satu tempat saja per bahasa, di bagian awal berkas laporan. Blok `mermaid` di mockup tidak dipakai lagi, karena gambarnya tidak ikut berubah kalau blok itu diedit **(usul)**.
- Warna: merah untuk bahaya tinggi, kuning untuk sedang. Setiap kotak bermasalah juga bertuliskan "perlu diperbaiki" ("needs fixing"), supaya artinya tidak bergantung pada warna.
- Di HP, tabel temuan berubah menjadi daftar dan diagram menjadi tegak, seperti di mockup.

## 8. Tampilan dan gerak

**Warna:** hijau tua logo `#10442f` sebagai latar, mint `#78e4a8` sebagai aksen, kuning dan merah hanya untuk contoh aplikasi dan tanda bahaya. Semua nilai ada di `design/landing-v3/tokens.css`. Beranda punya satu tampilan saja, tanpa tombol mode gelap **(usul)**.

**Font:** Rethink Sans, dan Spline Sans Mono untuk kode. Disajikan dari situs sendiri, tidak lagi dari Google Fonts **(usul)**.

**Papan (sekitar 4,3 detik, sekali per kunjungan halaman):**
1. Mulai sebagai satu aplikasi utuh.
2. Terpisah menjadi empat papan, lalu namanya muncul di lantai.
3. Garis pemeriksa lewat, baris kode yang salah menyala merah, lampu server ikut merah.
4. Setelah selesai, lampu server berkedip pelan. Papan terangkat sedikit saat disentuh kursor.

**Alur pesanan:** berjalan saat diagram masuk layar dan saat tombol putar ulang ditekan. Label "Pesanan" berjalan dari Login ke Dapur, dan kotak bermasalah bergetar serta berubah warna saat dilewati.

**Bagian lain:** empat lapisan dan tiga metode masuk bergantian, sekali saja.

**Aturan yang tidak boleh dilanggar:**
- Judul, kalimat, dan tombol tampil langsung. Tidak menunggu animasi.
- Papan hanya memakai ruang di bawah teks, jadi tidak pernah menyentuh tombol di ukuran layar mana pun.
- 3D berhenti menggambar saat tidak terlihat di layar.
- Gambar diam dipakai, tanpa mengunduh 3D, kalau pengunjung mengurangi gerak, menyalakan hemat data, atau koneksinya terbaca 2G/3G **(usul)**.
- Gambar diam juga dipakai kalau 3D gagal atau belum siap dalam 4 detik. Setelah gambar diam tampil, 3D tidak boleh menyela **(usul)**.
- Kalau satu detik pertama rata-rata di bawah 24 gambar per detik, animasi langsung lompat ke posisi akhir **(usul)**.
- Tanpa JavaScript, seluruh isi tetap terbaca dan diagram tampil dalam keadaan jadi.

**Gambar:** tekstur papan dan gambar diam dibuat dari HTML dan Blender di `design/landing-v3/`. Versi Inggris butuh teksturnya sendiri dan dua gambar diam sendiri, karena tulisan di papan ikut berubah.

## 9. Pengaruh ke bagian lain situs

- **Halaman produk:** alamat tetap. Menu "Jasa Custom" menjadi "Layanan" ke `/#paket`. "Anda" menjadi "kamu" atau "-mu". Kata "saya" dihapus, termasuk di pertanyaan umum dan pesan WhatsApp. Kartu "Usulkan ide" tetap ada di sana.
- **Tautan produk di beranda:** nama dan gambar menuju halaman produk, "Buka ..." menuju aplikasinya. Di `/en/`, semuanya langsung ke aplikasi karena halaman produknya belum berbahasa Inggris **(usul)**.
- **Data:** nama, alamat aplikasi, dan gambar produk tetap diambil dari `src/data/site.ts`, jadi produk baru cukup ditambah di satu tempat.
- **Bahasa:** kedua beranda saling menyebut padanannya untuk Google (`hreflang`). Halaman produk tidak punya pilihan bahasa karena baru ada versi Indonesianya. Pengunjung tidak dialihkan otomatis berdasarkan bahasa browser **(usul)**.
- **Pencatat kunjungan:** Medama tetap terpasang di kedua halaman. Tidak ada cookie.
- **Server:** tetap situs statis di Dokploy, tanpa layanan baru.
- **README** diperbarui, dan kode beranda lama yang tidak dipakai dihapus.

## 10. Batasan kerja

- Dikerjakan di branch terpisah. Setiap push ke `main` langsung tayang, jadi penggabungan ke `main` menunggu persetujuan pemilik.
- Paket baru dibatasi pada `three` dan berkas font.
- Tidak menyentuh project lain di VPS dan tidak memasang cookie di `.shaziadev.id`.

## 11. Dinyatakan selesai kalau

1. `npm run build` berhasil, dan `/`, `/en/`, serta tiga halaman produk terbuka dari container nginx. Container diperiksa setelah tayang, karena komputer kerja tidak punya Docker.
2. `#check`, `#laporan`, `#paket`, dan `#produk` mendarat tepat di kedua bahasa.
3. Papan tidak menyentuh teks atau tombol di 13 ukuran layar pada `hit.mjs`, di kedua bahasa.
4. Tidak ada geser ke samping pada lebar 320, 390, 1280, dan 1920.
5. Empat keadaan lolos: normal, gerak dikurangi, tanpa JavaScript, dan tanpa WebGL.
6. Kata "saya" dan "Anda" tidak ada lagi di hasil build versi Indonesia.
7. Build gagal kalau ada teks yang hanya tersedia di satu bahasa.
8. Kode 3D paling besar 150 KB terkompresi dan tidak menahan tampilnya judul.
9. Semua tombol WhatsApp membuka pesan yang sesuai tabel di bagian 6.
10. Pemilik sudah mencobanya di HP asli sebelum tayang.

## 12. Diserahkan ke pembangun

- Pembagian komponen, nama berkas, dan cara menyimpan teks dua bahasa.
- Cara mengubah Markdown menjadi HTML, asal terjadi saat build.
- Cara memuat font dan membagi CSS, asal gaya beranda tidak mengubah halaman produk.
- Susunan footer dan letak pilihan bahasa di HP.
- Bentuk pemeriksaan otomatis untuk bagian 11.
