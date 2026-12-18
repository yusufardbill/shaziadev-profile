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
  servis: 'Servis & Retail',
  legal: 'Legal & Perizinan',
  tools: 'Tools UMKM & Kreator',
  belajar: 'Pendidikan',
} as const;
export type CategoryId = keyof typeof categories;

export type Status = 'live' | 'segera';
export const statusLabel: Record<Status, string> = { live: 'Live', segera: 'Segera hadir' };

export type IconName =
  | 'chat' | 'users' | 'wrench' | 'rocket' | 'x' | 'check' | 'chevron'
  | 'plus' | 'bell' | 'scale' | 'sun' | 'moon' | 'box';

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
  /** Hero halaman detail dan pratinjau kartu. `kbli` = pratinjau buatan (produk belum rilis). */
  preview: { type: 'screens'; hero: Screen } | { type: 'kbli' };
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
}

const shotOf = (product: string) => (name: string, alt: string): Screen => ({ src: `/screenshots/${product}/${name}.webp`, alt });
const shot = shotOf('cekservis');
const tbShot = shotOf('toolbox');
const skdShot = shotOf('latihskd');

export const products: Product[] = [
  {
    slug: 'cekservis',
    name: 'CekServis',
    category: 'servis',
    status: 'live',
    theme: {
      light: { accent: '#00685f', onAccent: '#ffffff', container: '#ccfbf1', onContainer: '#00201d' },
      dark: { accent: '#5cc8b8', onAccent: '#042420', container: '#103834', onContainer: '#9eece0' },
    },
    icon: { type: 'image', src: '/products/cekservis.svg' },
    forWho: 'Konter HP, laptop & servis elektronik',
    line: 'Nota servis dari satu kalimat, pelanggan cek status sendiri di WhatsApp.',
    heroLine: 'Nota servis dari satu kalimat, pelanggan cek status sendiri di WhatsApp.',
    priceNote: 'Mulai gratis',
    primary: { label: 'Coba gratis', href: 'https://cekservis.shaziadev.id' },
    ask: { label: 'Tanya via WhatsApp', href: waLink('Halo Shazia Dev, saya mau tanya tentang CekServis.') },
    preview: { type: 'screens', hero: shot('asisten', 'Asisten AI CekServis menyusun draf nota dari satu kalimat') },
    problem: {
      title: 'Dari nota kertas ke alur yang rapi',
      before: [
        'Nota kertas sering terselip atau tulisan tangan sulit dibaca',
        'Pelanggan menelepon berkali-kali menanyakan HP sudah jadi atau belum',
        'Antrean unit di meja teknisi bercampur dan susah dilacak',
      ],
      after: [
        'Ketik satu kalimat seperti chat, nota digital langsung rapi',
        'Pelanggan cek status sendiri lewat link nota atau balas "cek" di WhatsApp',
        'Semua unit masuk, dikerjakan, dan siap diambil terlihat jelas di dashboard',
      ],
    },
    steps: {
      title: 'Cara kerja CekServis',
      intro: 'Tiga langkah sederhana dari meja penerima servis sampai barang diambil pelanggan.',
      items: [
        {
          title: 'Asisten AI rapikan nota',
          body: 'Ketik satu kalimat seperti "HP Oppo A5 layar pecah, Rina 0812xxx, 450rb DP 150rb". AI menyusun draf nota dan menghitung sisa pembayaran.',
          screen: shot('asisten', 'Asisten AI CekServis'),
        },
        {
          title: 'Halaman nota pelanggan',
          body: 'Kirim link nota dari WhatsApp toko dalam sekali tap. Pelanggan melihat progres pengerjaan tanpa menelepon toko.',
          screen: shot('nota', 'Halaman nota servis yang dibuka pelanggan'),
        },
        {
          title: 'Dashboard antrean konter',
          body: 'Pantau unit yang belum dicek, sedang di meja teknisi, dan yang sudah siap diambil dalam satu layar.',
          screen: shot('dashboard', 'Dashboard antrean CekServis'),
        },
      ],
    },
    // Sama dengan QUOTA_PACKAGES di app/config.py repo CekServis.
    pricing: {
      title: 'Harga CekServis',
      intro: 'Isi ulang kuota kapan saja, bayar langsung pakai QRIS.',
      free: 'Mulai gratis: 10 nota + 20 pesan AI',
      packages: [
        { name: 'Servis Kecil', qty: '25 nota + 50 pesan AI', price: 10000 },
        { name: 'Servis Harian', qty: '55 nota + 110 pesan AI', price: 20000, badge: 'Bonus 5 nota' },
        { name: 'Servis Ramai', qty: '120 nota + 240 pesan AI', price: 40000 },
        { name: 'Servis Besar', qty: '260 nota + 520 pesan AI', price: 80000 },
      ],
    },
    faq: [
      { q: 'Perlu install aplikasi?', a: 'Tidak perlu. CekServis langsung dibuka dari browser HP atau laptop toko Anda, dan bisa dipasang ke layar utama HP.' },
      { q: 'Pelanggan perlu daftar?', a: 'Tidak perlu. Pelanggan cukup membuka link nota atau mengirim "cek" di WhatsApp.' },
      { q: 'Bayarnya bagaimana?', a: 'Isi ulang kuota langsung pakai QRIS, tanpa langganan bulanan otomatis.' },
      { q: 'Nomor pelanggan aman?', a: 'Aman. Nomor HP pelanggan tidak pernah tampil di halaman nota, dan data hanya dipakai untuk nota dan cek status toko Anda sendiri.' },
      { q: 'Bisa dipakai di HP?', a: 'Bisa. Tampilan CekServis dirancang untuk dipakai langsung dari layar HP di meja konter.' },
    ],
    closing: { title: 'Siap rapikan nota servis di konter Anda?', body: 'Mulai gratis 10 nota + 20 pesan AI, tanpa kartu kredit.' },
    release: { date: 'Des 2026', title: 'CekServis rilis' },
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
    preview: { type: 'screens', hero: tbShot('katalog', 'Katalog Toolbox berisi ekstensi Chrome untuk UMKM dan kreator') },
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
    preview: { type: 'screens', hero: skdShot('soal', 'Soal TWK di layar latihan LatihSKD') },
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
  },
  {
    slug: 'cekkbli',
    name: 'Cek KBLI',
    category: 'legal',
    status: 'segera',
    theme: {
      light: { accent: '#1e3a8a', onAccent: '#ffffff', container: '#dbeafe', onContainer: '#1e3a8a' },
      dark: { accent: '#7ca2f5', onAccent: '#0c1b3d', container: '#1b2b52', onContainer: '#d2e0ff' },
    },
    icon: { type: 'symbol', name: 'scale' },
    forWho: 'Notaris & biro jasa pendirian PT',
    line: 'Kode KBLI, syarat izin OSS dan draf penawaran dari deskripsi usaha klien.',
    heroLine: 'Kode KBLI 2020 & 2025, syarat izin OSS dan draf penawaran harga otomatis dari deskripsi usaha klien.',
    priceNote: 'Gratis dicoba',
    primary: { label: 'Kabari saya saat rilis', href: waLink('Halo Shazia Dev, kabari saya saat Cek KBLI rilis.'), icon: 'bell' },
    ask: { label: 'Tanya via WhatsApp', href: waLink('Halo Shazia Dev, saya mau tanya tentang Cek KBLI.') },
    preview: { type: 'kbli' },
    problem: {
      title: 'Dari dokumen ratusan halaman ke jawaban akurat',
      before: [
        'Staf harus membolak-balik PDF regulasi ratusan halaman setiap ada klien baru',
        'Mengetik ulang proposal harga dari nol setiap calon klien bertanya',
      ],
      after: [
        'Dicocokkan langsung ke buku resmi KBLI 2020 & 2025 agar tidak mengarang kode',
        'Syarat izin OSS dan draf penawaran harga langsung siap dikirim ke klien',
      ],
    },
    steps: {
      title: 'Cara kerja Cek KBLI',
      intro: 'Tiga langkah cepat dari chat calon klien hingga draf penawaran siap kirim.',
      items: [
        { title: 'Tempel deskripsi usaha klien', body: 'Salin penjelasan singkat rencana usaha dari WhatsApp calon klien, tanpa format khusus.' },
        { title: 'Cocokkan ke buku KBLI 2020 & 2025', body: 'Referensi resmi KBLI 2020 & 2025 diperiksa berlapis agar kode tepat, tingkat risiko jelas, dan syarat izin OSS lengkap.' },
        { title: 'Terima draf penawaran harga', body: 'Draf proposal biaya pendirian PT atau pengurusan izin langsung terbentuk rapi dan siap dikirim ke klien.' },
      ],
    },
    faq: [
      { q: 'Kapan Cek KBLI rilis?', a: 'Sedang kami siapkan. Klik "Kabari saya saat rilis" dan kami hubungi lewat WhatsApp begitu dibuka.' },
      { q: 'Apakah merujuk aturan KBLI terbaru?', a: 'Ya, setiap pencarian dicocokkan langsung ke buku resmi KBLI 2020 dan 2025.' },
      { q: 'Cocok untuk kantor notaris dan biro jasa?', a: 'Ya, dirancang khusus untuk staf legal, notaris, dan biro jasa pendirian PT.' },
    ],
    closing: { title: 'Ingin jadi yang pertama mencoba Cek KBLI?', body: 'Daftar lewat WhatsApp, kami kabari langsung saat akses dibuka.' },
    release: { date: 'Segera', title: 'Cek KBLI, pencari kode KBLI & syarat izin OSS' },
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
