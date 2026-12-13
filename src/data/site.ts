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
} as const;
export type CategoryId = keyof typeof categories;

export type Status = 'live' | 'segera';
export const statusLabel: Record<Status, string> = { live: 'Live', segera: 'Segera hadir' };

export type IconName =
  | 'chat' | 'users' | 'wrench' | 'rocket' | 'x' | 'check' | 'chevron'
  | 'plus' | 'bell' | 'scale' | 'sun' | 'moon';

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

const shot = (name: string, alt: string): Screen => ({ src: `/screenshots/cekservis/${name}.webp`, alt });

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
