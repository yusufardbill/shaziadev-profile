// Satu sumber data untuk seluruh katalog.
// Produk baru = tambah satu objek di `products`. Halaman /produk/<slug> dibuat otomatis.

export const WA_NUMBER = '6285189260535';
export const WA_DISPLAY = '0851-8926-0535';

export const waLink = (text?: string) =>
  `https://wa.me/${WA_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const WA_PLAIN = waLink();
export const WA_CUSTOM = waLink('Halo Shazia Dev, saya mau diskusi solusi AI custom untuk usaha saya.');
export const WA_IDEA = waLink('Halo Shazia Dev, saya mau usulkan ide produk AI.');

export const categories = {
  dokumen: 'Catatan & Dokumentasi',
  tools: 'Tools UMKM & Kreator',
  belajar: 'Pendidikan',
} as const;
export type CategoryId = keyof typeof categories;

export type Lang = 'id' | 'en';

export type Status = 'live' | 'segera';
export const statusLabel: Record<Status, string> = { live: 'Live', segera: 'Segera hadir' };

export type IconName =
  | 'chat' | 'users' | 'wrench' | 'rocket' | 'x' | 'check' | 'chevron'
  | 'plus' | 'bell' | 'sun' | 'moon' | 'box';

export interface Screen { src: string; alt: string }

export interface Palette { accent: string; onAccent: string; container: string; onContainer: string }

export interface Product {
  slug: string;
  name: string;
  category: CategoryId;
  status: Status;
  /** Warna produk (terang + gelap). Hanya dipakai di ikon, badge, dan bagian milik produk itu. */
  theme: { light: Palette; dark: Palette };
  icon: { type: 'image'; src: string } | { type: 'symbol'; name: IconName };
  forWho: string;
  /** Satu kalimat untuk kartu katalog. */
  line: string;
  /** Kalimat di hero halaman detail. */
  heroLine: string;
  /** Teks kecil di kaki kartu: "Mulai gratis", dll. */
  priceNote: string;
  primary: { label: string; href: string; icon?: IconName };
  ask: { label: string; href: string };
  /** Screenshot untuk hero halaman detail dan pratinjau kartu. */
  preview: Screen;
  problem: { title: string; before: string[]; after: string[] };
  steps: { title: string; intro: string; items: { title: string; body: string; screen?: Screen }[] };
  pricing?: {
    title: string;
    intro: string;
    free: string;
    packages: { name: string; qty: string; price: number; badge?: string }[];
  };
  faq: { q: string; a: string }[];
  closing: { title: string; body: string };
  release: { date: string; title: string };
  /** Bagian "Produk" di beranda, dua bahasa. */
  landing: { shot: string; text: Record<Lang, { line: string; open: string; alt: string }> };
}

const shotOf = (product: string) => (name: string, alt: string): Screen => ({ src: `/screenshots/${product}/${name}.webp`, alt });
const shazyShot = shotOf('shazydoc');
const tbShot = shotOf('toolbox');
const skdShot = shotOf('latihskd');

export const products: Product[] = [
  {
    slug: 'shazydoc',
    name: 'Shazydoc',
    category: 'dokumen',
    status: 'live',
    theme: {
      light: { accent: '#b0452b', onAccent: '#ffffff', container: '#f4e8e4', onContainer: '#6b2414' },
      dark: { accent: '#e88b72', onAccent: '#2b0f08', container: '#3f231c', onContainer: '#f8cfc3' },
    },
    icon: { type: 'image', src: '/products/shazydoc.svg' },
    forWho: 'Developer, penulis & tim produk',
    line: 'Catatan Markdown yang bisa dibaca dan ditulis AI Anda. Langsung pakai tanpa akun.',
    heroLine: 'Catatan Markdown yang tersimpan di browser Anda dan bisa dibaca atau ditulis AI seperti Claude, Cursor, dan Codex. Langsung pakai tanpa akun.',
    priceNote: 'Mulai gratis',
    primary: { label: 'Coba gratis', href: 'https://shazydoc.cloud' },
    ask: { label: 'Tanya via WhatsApp', href: waLink('Halo Shazia Dev, saya mau tanya tentang Shazydoc.') },
    preview: shazyShot('editor', 'Catatan rencana rilis di editor Shazydoc, lengkap dengan checklist dan diagram'),
    problem: {
      title: 'Dari dokumen tercecer ke satu sumber yang dipahami AI',
      before: [
        'Dokumen tersebar di chat, Google Docs, dan repo, lalu cepat basi',
        'Konteks proyek harus ditempel ulang setiap membuka chat AI baru',
        'Menulis PRD atau kontrak API selalu mulai dari halaman kosong',
      ],
      after: [
        'Semua catatan ada di satu tempat, rapi dengan tag dan link antar catatan',
        'AI membaca catatan Anda langsung lewat MCP, tanpa salin tempel',
        'Template siap pakai untuk PRD, ADR, laporan bug, notulen, dan lainnya',
      ],
    },
    steps: {
      title: 'Cara kerja Shazydoc',
      intro: 'Mulai menulis dulu. Akun dan koneksi AI bisa menyusul saat dibutuhkan.',
      items: [
        {
          title: 'Buka dan langsung menulis',
          body: 'Tulis dengan Markdown, lengkap dengan checklist, gambar, dan diagram Mermaid. Catatan tersimpan di browser Anda, tanpa perlu daftar.',
          screen: shazyShot('editor', 'Editor Shazydoc'),
        },
        {
          title: 'Mulai dari template',
          body: 'Pilih PRD, ADR, RFC, laporan bug, notulen rapat, atau kontrak API. Ada juga paket "Spec before code" untuk menyusun spesifikasi sebelum coding.',
          screen: shazyShot('template', 'Daftar template di Shazydoc'),
        },
        {
          title: 'Sambungkan ke AI Anda',
          body: 'Masuk ke akun, nyalakan sinkronisasi, lalu hubungkan Claude, Cursor, atau Codex lewat MCP. Anda yang menentukan aksesnya: hanya baca, hanya mengusulkan, atau baca dan tulis.',
          screen: shazyShot('mcp', 'Panduan menghubungkan alat AI ke Shazydoc lewat MCP'),
        },
      ],
    },
    faq: [
      { q: 'Perlu bikin akun?', a: 'Tidak perlu untuk menulis. Akun baru dibutuhkan kalau Anda mau sinkronisasi antar perangkat, bekerja dalam tim, atau menghubungkan AI.' },
      { q: 'Gratis?', a: 'Ya, menulis di browser gratis tanpa batas jumlah catatan. Dengan akun gratis, Anda dapat sinkronisasi sampai 50 catatan atau 1 MB di 1 perangkat, plus 100 panggilan AI per hari. Harga paket Pro dan tim belum diumumkan.' },
      { q: 'Catatan saya disimpan di mana?', a: 'Di browser Anda, dan tidak dikirim ke server selama sinkronisasi belum dinyalakan. Cadangkan secara berkala lewat menu backup, karena catatan ikut hilang kalau data browser dihapus.' },
      { q: 'Apakah AI bisa menghapus catatan saya?', a: 'Tidak. AI tidak bisa menghapus catatan. Kalau Anda memberi akses tulis, versi lama tetap tersimpan di riwayat dan bisa dikembalikan.' },
      { q: 'Tampilannya bahasa Indonesia?', a: 'Tampilan aplikasinya berbahasa Inggris, tetapi isi catatan bebas pakai bahasa apa saja.' },
      { q: 'Bisa dipasang di server sendiri?', a: 'Bisa. Kode Shazydoc berlisensi AGPL-3.0 dan bisa dijalankan di server Anda sendiri.' },
    ],
    closing: { title: 'Siap punya catatan yang dipahami AI Anda?', body: 'Buka Shazydoc dan langsung menulis. Gratis, tanpa daftar.' },
    release: { date: 'Des 2026', title: 'Shazydoc, catatan Markdown untuk Anda dan AI' },
    landing: {
      shot: '/screenshots/shazydoc/editor.webp',
      text: {
        id: { line: 'Catatan Markdown yang bisa dibaca dan ditulis AI.', open: 'Buka Shazydoc', alt: 'Catatan rencana rilis di Shazydoc dengan checklist dan diagram' },
        en: { line: 'Markdown notes that AI can read and write.', open: 'Open Shazydoc', alt: 'A release plan in Shazydoc with a checklist and a diagram' },
      },
    },
  },
  {
    slug: 'latihskd',
    name: 'LatihSKD',
    category: 'belajar',
    status: 'live',
    theme: {
      light: { accent: '#2e4057', onAccent: '#ffffff', container: '#e3e8ee', onContainer: '#1c2836' },
      dark: { accent: '#8faac8', onAccent: '#191816', container: '#263240', onContainer: '#d6e2ef' },
    },
    icon: { type: 'image', src: '/products/latihskd.svg' },
    forWho: 'Pelamar CPNS yang menyiapkan SKD',
    line: 'Latihan SKD CPNS di HP: TWK, TIU, TKP, bisa langsung main tanpa daftar.',
    heroLine: 'Latihan SKD CPNS yang nyaman di HP. Simulasi CAT 110 soal, latihan santai per checkpoint, dan pangkat yang naik setiap kamu berlatih.',
    priceNote: 'Mulai gratis',
    primary: { label: 'Latihan gratis', href: 'https://latihskd.shaziadev.id' },
    ask: { label: 'Tanya via WhatsApp', href: waLink('Halo Shazia Dev, saya mau tanya tentang LatihSKD.') },
    preview: skdShot('soal', 'Soal TWK di layar latihan LatihSKD'),
    problem: {
      title: 'Dari tumpukan PDF soal ke latihan yang bikin balik lagi',
      before: [
        'Latihan dari PDF soal yang tidak nyaman dibaca di HP',
        'Tidak tahu subtes mana yang masih di bawah ambang batas',
        'Aplikasi latihan minta daftar dan langganan sebelum bisa mencoba',
      ],
      after: [
        'Soal tampil rapi di HP, progres tersimpan otomatis dan tetap jalan saat sinyal jelek',
        'Hasil per subtes dibandingkan dengan ambang batas TWK 65, TIU 80, TKP 166',
        'Langsung latihan tanpa daftar. Simulasi pertama gratis',
      ],
    },
    steps: {
      title: 'Cara kerja LatihSKD',
      intro: 'Latihan dibagi jadi langkah kecil supaya enak dicicil setiap hari.',
      items: [
        {
          title: 'Pilih paket di jalur latihan',
          body: 'Mulai dari Simulasi CAT #1 sebagai tes diagnosa. Pangkat dan XP naik setiap kamu menyelesaikan latihan.',
          screen: skdShot('jalur', 'Beranda LatihSKD dengan pangkat dan jalur paket'),
        },
        {
          title: 'Cicil per checkpoint',
          body: 'Setiap paket punya peta: checkpoint 20 soal dengan jeda mini game di antaranya, lalu Simulasi CAT di akhir.',
          screen: skdShot('peta', 'Peta checkpoint satu paket LatihSKD'),
        },
        {
          title: 'Kerjakan soal, buka pembahasan',
          body: 'Jawaban langsung dicek dan pembahasan dibuka per soal. Di Simulasi CAT, timer 100 menit jalan seperti ujian asli.',
          screen: skdShot('soal', 'Layar soal LatihSKD'),
        },
      ],
    },
    faq: [
      { q: 'Perlu daftar atau install aplikasi?', a: 'Tidak perlu. LatihSKD dibuka dari browser HP dan bisa dipasang ke layar utama. Progres tersimpan di HP kamu.' },
      { q: 'Gratis?', a: 'Simulasi CAT pertama (110 soal) gratis dan berfungsi sebagai tes diagnosa. Bundle latihan tambahan nanti bisa dibeli putus pakai QRIS, tanpa langganan.' },
      { q: 'Ada versi untuk laptop?', a: 'LatihSKD bisa dibuka dari browser laptop juga. Kalau mau latihan offline di Chrome, ambil gratis LatihSKD Seri 01 di Toolbox: simulasi 110 soal dengan timer dan pembahasan.' },
    ],
    closing: { title: 'Siap latihan SKD dari HP?', body: 'Langsung mulai dari satu soal. Gratis, tanpa daftar.' },
    release: { date: 'Des 2026', title: 'LatihSKD, latihan SKD CPNS di HP' },
    landing: {
      shot: '/screenshots/latihskd/jalur.webp',
      text: {
        id: { line: 'Latihan SKD CPNS di HP, tanpa daftar.', open: 'Buka LatihSKD', alt: 'Beranda LatihSKD dengan jalur paket simulasi CAT' },
        en: { line: 'Practice for Indonesia\'s civil service exam on your phone, no sign-up.', open: 'Open LatihSKD', alt: 'LatihSKD home with its path of practice exams' },
      },
    },
  },
  {
    slug: 'toolbox',
    name: 'Toolbox',
    category: 'tools',
    status: 'live',
    theme: {
      light: { accent: '#92400e', onAccent: '#ffffff', container: '#fef3c7', onContainer: '#451a03' },
      dark: { accent: '#f5b85c', onAccent: '#2a1700', container: '#3d2a10', onContainer: '#fde2b5' },
    },
    icon: { type: 'symbol', name: 'box' },
    forWho: 'UMKM, affiliate & kreator konten',
    line: 'Micro-tools siap pakai untuk kerja harian. Sekali bayar pakai QRIS, tanpa langganan.',
    heroLine: 'Ekstensi Chrome dan micro-tools siap pakai untuk kerja harian UMKM dan kreator. Bayar seikhlasnya pakai QRIS, file langsung bisa diunduh.',
    priceNote: 'Mulai Rp2.000',
    primary: { label: 'Lihat katalog', href: 'https://toolbox.shaziadev.id' },
    ask: { label: 'Tanya via WhatsApp', href: waLink('Halo Shazia Dev, saya mau tanya tentang produk di Toolbox.') },
    preview: tbShot('katalog', 'Katalog Toolbox berisi ekstensi Chrome untuk UMKM dan kreator'),
    problem: {
      title: 'Dari kerja manual berulang ke satu klik',
      before: [
        'Posting konten yang sama satu per satu ke X, Threads, LinkedIn, dan Facebook',
        'Link affiliate Shopee, TikTok Shop, dan Tokopedia tercecer di catatan dan chat',
        'Tool sejenis rata-rata minta langganan bulanan, padahal dipakai sesekali',
      ],
      after: [
        'Tulis sekali, postingan untuk semua kanal langsung siap dari browser',
        'Link affiliate tersimpan rapi dan bisa diubah jadi postingan WhatsApp atau utas Threads',
        'Sekali bayar seikhlasnya mulai Rp2.000, tool jadi milik Anda tanpa tagihan bulanan',
      ],
    },
    steps: {
      title: 'Cara kerja Toolbox',
      intro: 'Pilih tool, bayar pakai QRIS, lalu unduh. Tanpa daftar akun dan tanpa keranjang belanja.',
      items: [
        {
          title: 'Pilih tool di katalog',
          body: 'Ada KirimSerentak, AffiliStash, KirimLeads WA, EstafetKonteks, dan tool lain. Sebagian bisa diambil gratis.',
          screen: tbShot('katalog', 'Katalog Toolbox'),
        },
        {
          title: 'Lihat detail, lalu beli',
          body: 'Setiap tool punya penjelasan, gambar, dan langkah pakai. Tekan "Beli Sekarang" kalau sudah cocok.',
          screen: tbShot('detail', 'Halaman detail tool KirimSerentak'),
        },
        {
          title: 'Bayar seikhlasnya, langsung unduh',
          body: 'Cukup isi nama, pilih nominal, lalu bayar pakai QRIS dari DANA, GoPay, OVO, atau m-banking. Setelah pembayaran terverifikasi, link unduhan dan panduan instalasi langsung muncul.',
          screen: tbShot('checkout', 'Halaman checkout Toolbox dengan pilihan nominal seikhlasnya'),
        },
      ],
    },
    faq: [
      { q: 'Berapa harganya?', a: 'Kebanyakan tool bisa dibayar seikhlasnya mulai Rp2.000, dan ada juga yang gratis. Cukup sekali bayar, tanpa langganan.' },
      { q: 'Perlu bikin akun?', a: 'Tidak perlu. Cukup isi nama saat checkout. Email boleh dikosongkan.' },
      { q: 'Bayarnya pakai apa?', a: 'QRIS, jadi bisa dari DANA, GoPay, OVO, atau aplikasi m-banking. Pembayaran diverifikasi otomatis.' },
      { q: 'Kalau link unduhannya hilang?', a: 'Link unduhan berlaku 72 jam. Kalau ada kendala, hubungi kami lewat WhatsApp dan kami bantu sampai tool-nya jalan.' },
      { q: 'Tool-nya jalan di mana?', a: 'Sebagian besar berupa ekstensi Google Chrome di laptop atau PC. Panduan instalasinya muncul begitu pembayaran selesai.' },
    ],
    closing: { title: 'Cari tool yang pas untuk kerja harian Anda?', body: 'Lihat katalog Toolbox. Ada yang gratis, sisanya bayar seikhlasnya mulai Rp2.000.' },
    release: { date: 'Des 2026', title: 'Toolbox, katalog micro-tools UMKM & kreator' },
    landing: {
      shot: '/screenshots/toolbox/katalog.webp',
      text: {
        id: { line: 'Tool kecil untuk kerja harian UMKM dan kreator.', open: 'Buka Toolbox', alt: 'Katalog Toolbox berisi ekstensi Chrome dan tool web' },
        en: { line: 'Small tools for the daily work of small businesses and creators.', open: 'Open Toolbox', alt: 'The Toolbox catalogue of Chrome extensions and web tools' },
      },
    },
  },
];

export const productUrl = (p: Product) => `/produk/${p.slug}`;

/** Variabel CSS warna produk untuk atribut style. Dipakai bersama class `pt` (lihat site.css). */
export const themeStyle = (p: Product) => {
  const { light: l, dark: d } = p.theme;
  return [
    `--pl-a:${l.accent}`, `--pl-on:${l.onAccent}`, `--pl-c:${l.container}`, `--pl-onc:${l.onContainer}`,
    `--pd-a:${d.accent}`, `--pd-on:${d.onAccent}`, `--pd-c:${d.container}`, `--pd-onc:${d.onContainer}`,
  ].join(';');
};
export const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
