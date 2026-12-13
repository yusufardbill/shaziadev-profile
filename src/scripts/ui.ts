// Interaksi kecil untuk seluruh situs. Semua konten tetap tampil walau script ini gagal:
// elemen hanya disembunyikan di CSS saat <html> punya class .js, dan langsung dimunculkan di sini.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Muncul saat di-scroll */
function initReveal() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!('IntersectionObserver' in window) || reduce) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  // Kartu di satu grid muncul berurutan.
  document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
    group.querySelectorAll<HTMLElement>(':scope > [data-reveal]').forEach((el, i) => {
      el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
    });
  });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  els.forEach((el) => io.observe(el));
}

/* 2. Filter katalog, dengan animasi geser (FLIP) */
function initFilter() {
  const bar = document.querySelector<HTMLElement>('[data-filters]');
  const grid = document.querySelector<HTMLElement>('[data-catalog]');
  if (!bar || !grid) return;
  const cards = Array.from(grid.querySelectorAll<HTMLElement>('.pcard'));

  const matches = (el: HTMLElement, f: string) =>
    f === 'all' || el.dataset.status === f || el.dataset.category === f;

  bar.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('button[data-filter]');
    if (!btn) return;
    const f = btn.dataset.filter!;
    bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

    const items = Array.from(grid.children) as HTMLElement[];
    const before = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
    cards.forEach((c) => (c.hidden = !matches(c, f)));
    const empty = grid.querySelector<HTMLElement>('[data-empty]');
    if (empty) empty.hidden = cards.some((c) => !c.hidden);
    if (reduce) return;

    items.forEach((el) => {
      if (el.hidden) return;
      const a = before.get(el)!;
      const b = el.getBoundingClientRect();
      const wasHidden = a.width === 0 && a.height === 0;
      if (wasHidden) {
        el.animate(
          [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }],
          { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
      } else if (a.left !== b.left || a.top !== b.top) {
        el.animate(
          [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }],
          { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
      }
    });
  });
}

/* 3. "Cara kerja": layar di panel sticky ikut berganti sesuai langkah yang sedang dibaca */
function initSteps() {
  const wrap = document.querySelector<HTMLElement>('[data-steps]');
  if (!wrap || !('IntersectionObserver' in window)) return;
  const stage = wrap.querySelector<HTMLElement>('[data-stage]');
  const steps = Array.from(wrap.querySelectorAll<HTMLElement>('[data-step]'));
  if (!stage) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const n = (e.target as HTMLElement).dataset.step!;
        stage.dataset.active = n;
        steps.forEach((s) => s.classList.toggle('is-active', s.dataset.step === n));
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  steps.forEach((s) => io.observe(s));
}

/* 4. Mode terang/gelap. Saat diganti, tema baru menyebar melingkar dari tombolnya. */
function initTheme() {
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'));
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    if (meta) meta.content = dark ? '#181c1f' : '#faf9f6';
    buttons.forEach((b) => b.setAttribute('aria-label', dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'));
  };
  const apply = (t: 'light' | 'dark') => { root.dataset.theme = t; sync(); };
  sync();

  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('sd-theme', next); } catch (e) {}
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
      if (!doc.startViewTransition || reduce) return apply(next);
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add('theme-switching');
      const vt = doc.startViewTransition(() => apply(next));
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' },
        ).finished.finally(() => root.classList.remove('theme-switching'));
      }).catch(() => root.classList.remove('theme-switching'));
    }),
  );

  // Ikuti perubahan pengaturan perangkat selama pengunjung belum memilih sendiri.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved: string | null = null;
    try { saved = localStorage.getItem('sd-theme'); } catch (err) {}
    if (!saved) apply(e.matches ? 'dark' : 'light');
  });
}

initTheme();
initReveal();
initFilter();
initSteps();
