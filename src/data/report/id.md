---
# Diagram alur dan nomor temuannya diatur di sini. Build gagal kalau tidak cocok dengan tabel temuan.
file: laporan-contoh.md
tables: [Data pemeriksaan, Tabel temuan]
levels: { Tinggi: high, Sedang: mid, Rendah: low }
flow:
  flag: perlu diperbaiki
  token: Pesanan
  alt: Diagram alur pesanan. Login, kabar lunas, detail pesanan, dan database ditandai perlu diperbaiki.
  steps:
    - { key: login, label: Login, finding: T4, level: mid }
    - { key: buat, label: Buat pesanan }
    - { key: bayar, label: Bayar }
    - { key: lunas, label: Kabar lunas, finding: T2, level: high }
    - { key: detail, label: Detail pesanan, finding: T1, level: high }
    - { key: dapur, label: Dapur }
  branch: { from: detail, key: db, label: Database, finding: T3, level: mid }
---

# Laporan pre-launch check

| Aplikasi | Kedai Contoh, pemesanan kopi online |
| --- | --- |
| Yang diperiksa | Tampilan, kode, database, server |
| Cara periksa | Dari luar, baca kode, dan uji di staging |
| Pemeriksa | Senior Software Engineer, Shazia Dev |

## Ringkasan

**Belum siap release.** Dua temuan harus beres dulu, tiga lainnya bisa menyusul.

## Alur pesanan

<!-- alur -->

## Temuan

| No | Temuan | Lapisan | Bahaya | Perbaikan |
| --- | --- | --- | --- | --- |
| T1 | Pelanggan bisa membuka pesanan orang lain | Kode | Tinggi | Cek pemilik pesanan |
| T2 | Kabar lunas diterima tanpa tanda tangan | Kode | Tinggi | Verifikasi tanda tangan |
| T3 | Cadangan data belum pernah dicoba dipulihkan | Database | Sedang | Uji pemulihan |
| T4 | Percobaan login tidak dibatasi | Server | Sedang | Batasi per alamat IP |
| T5 | Foto menu terlalu berat untuk HP | Tampilan | Rendah | Perkecil gambar |

## T1. Pesanan orang lain bisa dibuka

Ganti nomor di alamat `/pesanan/1042` menjadi `1043`, lalu nama dan alamat pelanggan lain muncul.

```diff
- const order = await db.order.find({ id })
+ const order = await db.order.find({ id, userId: user.id })
```

## Sebelum release

- [ ] T1 dan T2 diperbaiki
- [ ] Dua temuan itu dicek ulang
- [x] HTTPS aktif di semua halaman
- [x] Kunci rahasia tidak ada di kode
