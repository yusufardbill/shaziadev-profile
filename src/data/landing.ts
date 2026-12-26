// Semua teks beranda, dua bahasa. Build gagal kalau salah satunya kurang (lihat shape.ts).
// Isi layanan adalah janji ke calon klien: jangan ditambah atau dikurangi tanpa persetujuan pemilik.
import { products, waLink, type Lang } from './site.ts';
import { assertSameShape } from './shape.ts';

export interface Offer { name: string; body: string; cta: string; /** URL wa.me lengkap */ wa: string }

export interface LandingText {
  path: '/' | '/en/';
  ogImage: '/og.png' | '/og-en.png';
  ogLocale: 'id_ID' | 'en_US';
  ogAlt: string;
  title: string;
  description: string;
  nav: { label: string; home: string; language: string; check: string; report: string; services: string; products: string };
  /** Judul dipecah dua baris untuk layar lebar. */
  hero: { title: [string, string]; line: string; cta: string; sample: string; imageAlt: string };
  why: { title: string; you: string; them: string; rows: [string, string][] };
  /** Nama lapisan juga tampil di lantai papan. */
  layers: { title: string; items: { key: 'ui' | 'code' | 'db' | 'server'; name: string; points: string[] }[] };
  depth: { title: string; steps: { name: string; body: string }[]; limit: string };
  report: { title: string; note: string; replay: string };
  services: { title: string; note: string; main: Offer & { points: string[] }; others: [Offer, Offer] };
  products: { title: string };
  closing: { title: string };
  /** URL wa.me untuk "Minta pre-launch check". */
  waCheck: string;
}

export const landing: Record<Lang, LandingText> = {
  id: {
    path: '/',
    ogImage: '/og.png',
    ogLocale: 'id_ID',
    ogAlt: 'Yakin Aplikasimu Aman Sebelum Release?',
    title: 'Shazia Dev: pre-launch check untuk aplikasimu',
    description: 'Aplikasimu diperiksa Senior Software Engineer sebelum release, dari tampilan sampai server.',
    nav: { label: 'Utama', home: 'Shazia Dev, beranda', language: 'Bahasa', check: 'Check', report: 'Laporan', services: 'Paket', products: 'Produk' },
    hero: {
      title: ['Yakin Aplikasimu Aman', 'Sebelum Release?'],
      line: 'Atau mau dibantu check oleh Senior Software Engineer?',
      cta: 'Minta pre-launch check',
      sample: 'Lihat contoh laporan',
      imageAlt: 'Aplikasi contoh dipisah menjadi empat papan: tampilan, kode, database, dan server. Satu baris kode menyala merah.',
    },
    why: {
      title: 'Jalan lancar belum tentu aman.',
      you: 'Waktu kamu coba',
      them: 'Waktu orang iseng coba',
      rows: [
        ['Login berhasil.', 'Ganti satu angka di alamatnya, pesanan orang lain ikut terbuka.'],
        ['Pembayaran masuk.', 'Kirim kabar lunas palsu, barang tetap dikirim.'],
        ['Data tersimpan.', 'Server rusak sekali, cadangannya ternyata tidak bisa dipulihkan.'],
      ],
    },
    layers: {
      title: 'Empat lapisan yang dicek',
      items: [
        { key: 'ui', name: 'Tampilan', points: ['Form dan pesan error', 'Kecepatan di HP', 'Data yang ikut terkirim ke browser'] },
        { key: 'code', name: 'Kode', points: ['Login dan hak akses', 'Alur pembayaran', 'Kunci rahasia dan paket usang'] },
        { key: 'db', name: 'Database', points: ['Akses dari luar', 'Penyimpanan data pribadi', 'Cadangan dan pemulihannya'] },
        { key: 'server', name: 'Server', points: ['HTTPS dan port terbuka', 'Pembaruan sistem', 'Log dan pemantauan'] },
      ],
    },
    depth: {
      title: 'Sejauh apa pengecekannya?',
      steps: [
        { name: 'Dari luar', body: 'Aplikasimu dibuka seperti pengunjung biasa, lalu semua yang terlihat dicatat.' },
        { name: 'Dari dalam', body: 'Kodenya dibaca, terutama login, pembayaran, dan data pelanggan.' },
        { name: 'Dicoba langsung', body: 'Celahnya diuji di staging dengan akun percobaan.' },
      ],
      limit: 'Servermu tidak dibanjiri, datamu tidak diubah, dan data pelanggan asli tidak disentuh. Ini pengecekan dasar, bukan sertifikasi keamanan.',
    },
    report: {
      title: 'Laporan yang kamu terima',
      note: 'Aplikasi dan temuan di bawah ini contoh, bukan milik klien.',
      replay: 'Putar ulang alurnya',
    },
    services: {
      title: 'Tiga cara dibantu',
      note: 'Harga menyesuaikan ukuran aplikasimu, dan bisa dinego lewat WhatsApp.',
      main: {
        name: 'Pre-launch check',
        body: 'Untuk aplikasi yang sebentar lagi release.',
        points: ['Empat lapisan dicek', 'Kode dibaca', 'Celah diuji di staging', 'Laporan lengkap dengan cara memperbaikinya', 'Cek ulang satu kali setelah diperbaiki'],
        cta: 'Tanya harga pre-launch check',
        wa: waLink('Halo Shazia Dev, mau tanya harga pre-launch check.'),
      },
      others: [
        {
          name: 'Review kode dan keamanan dasar',
          body: 'Untuk aplikasi yang sudah jalan. Login, hak akses, pembayaran, dan kunci rahasia dibaca, lalu temuannya ditulis dalam laporan.',
          cta: 'Tanya harga review',
          wa: waLink('Halo Shazia Dev, mau tanya harga review kode dan keamanan.'),
        },
        {
          name: 'Setup dan rawat server',
          body: 'Dari server kosong sampai aplikasimu online dengan HTTPS. Lanjut dengan cadangan data, pembaruan, dan pemantauan rutin.',
          cta: 'Tanya harga server',
          wa: waLink('Halo Shazia Dev, mau tanya harga setup dan rawat server.'),
        },
      ],
    },
    products: { title: 'Yang sudah release dari Shazia Dev' },
    closing: { title: 'Aplikasimu mau release kapan?' },
    waCheck: waLink('Halo Shazia Dev, mau minta pre-launch check.'),
  },

  en: {
    path: '/en/',
    ogImage: '/og-en.png',
    ogLocale: 'en_US',
    ogAlt: 'Sure Your App Is Safe Before Release?',
    title: 'Shazia Dev: pre-launch check for your app',
    description: 'A Senior Software Engineer checks your app before release, from interface to server.',
    nav: { label: 'Main', home: 'Shazia Dev, home', language: 'Language', check: 'Check', report: 'Report', services: 'Services', products: 'Products' },
    hero: {
      title: ['Sure Your App Is Safe', 'Before Release?'],
      line: 'Or want a Senior Software Engineer to check it?',
      cta: 'Request a pre-launch check',
      sample: 'See a sample report',
      imageAlt: 'A sample app split into four boards: interface, code, database, and server. One line of code is lit red.',
    },
    why: {
      title: "Running fine doesn't mean safe.",
      you: 'When you try it',
      them: 'When someone pokes at it',
      rows: [
        ['Login works.', "Change one number in the address and someone else's order opens."],
        ['Payment goes through.', 'Send a fake "paid" notice and the goods still ship.'],
        ['Data is saved.', "The server fails once, and the backup can't be restored."],
      ],
    },
    layers: {
      title: 'Four layers get checked',
      items: [
        { key: 'ui', name: 'Interface', points: ['Forms and error messages', 'Speed on phones', 'Data that leaks to the browser'] },
        { key: 'code', name: 'Code', points: ['Login and permissions', 'Payment flow', 'Secret keys and outdated packages'] },
        { key: 'db', name: 'Database', points: ['Outside access', 'How personal data is stored', 'Backups and restoring them'] },
        { key: 'server', name: 'Server', points: ['HTTPS and open ports', 'System updates', 'Logs and monitoring'] },
      ],
    },
    depth: {
      title: 'How deep does the check go?',
      steps: [
        { name: 'From outside', body: 'Your app is opened like any visitor would, and everything visible is noted.' },
        { name: 'From inside', body: 'The code is read, above all login, payments, and customer data.' },
        { name: 'Tested for real', body: 'Weak spots are tried on staging with test accounts.' },
      ],
      limit: "Your server isn't flooded, your data isn't changed, and real customer data isn't touched. This is a basic check, not a security certification.",
    },
    report: {
      title: 'The report you get',
      note: "The app and findings below are examples, not a client's.",
      replay: 'Replay the flow',
    },
    services: {
      title: 'Three ways to get help',
      note: 'The price depends on the size of your app, and you can negotiate it on WhatsApp.',
      main: {
        name: 'Pre-launch check',
        body: 'For apps about to be released.',
        points: ['Four layers checked', 'Code read', 'Weak spots tested on staging', 'A full report with how to fix each one', 'One re-check after the fixes'],
        cta: 'Ask the pre-launch check price',
        wa: waLink('Hi Shazia Dev, what does a pre-launch check cost?'),
      },
      others: [
        {
          name: 'Code and basic security review',
          body: 'For apps already running. Login, permissions, payments, and secret keys are read, and the findings go into a report.',
          cta: 'Ask the review price',
          wa: waLink('Hi Shazia Dev, what does a code and security review cost?'),
        },
        {
          name: 'Server setup and care',
          body: 'From an empty server to your app online with HTTPS. Then regular backups, updates, and monitoring.',
          cta: 'Ask the server price',
          wa: waLink('Hi Shazia Dev, what does server setup and care cost?'),
        },
      ],
    },
    products: { title: 'Already released by Shazia Dev' },
    closing: { title: 'When does your app release?' },
    waCheck: waLink("Hi Shazia Dev, I'd like a pre-launch check."),
  },
};

assertSameShape(landing.id, landing.en);
for (const p of products) assertSameShape(p.landing.text.id, p.landing.text.en, `${p.slug}.landing`);
