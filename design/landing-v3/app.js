const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// 1. Hero boards. The still image stays as the fallback.
const canvas = document.querySelector('.boards-live');
if (canvas && !still) {
  const giveUp = setTimeout(() => root.classList.remove('hero-wait'), 4000);
  import('./hero.js').then((m) => m.start(canvas, { labels: canvas.dataset.labels.split(','), onReady() { clearTimeout(giveUp); root.classList.remove('hero-wait'); root.classList.add('hero-live'); } }))
    .catch((e) => { console.warn('Animasi papan tidak jalan, memakai gambar diam.', e); clearTimeout(giveUp); root.classList.remove('hero-wait'); });
} else root.classList.remove('hero-wait');

// 2. Order flow. Without this script the diagram simply shows its finished state.
const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
function play(svg) {
  svg.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  const q = (s) => svg.querySelector(s), route = JSON.parse(svg.dataset.route), tok = q('.token');
  const an = (el, kf, o) => el && el.animate(kf, { fill: 'both', easing: ease, ...o });
  const HOLD = 260, WALK = 420; let t = 250;
  svg.querySelectorAll('.edge').forEach((e) => an(e, [{ opacity: .18 }, { opacity: .18 }], { duration: 1 }));
  svg.querySelectorAll('.fill, .flag').forEach((e) => an(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 }));
  svg.querySelectorAll('.bad .name').forEach((e) => an(e, [{ transform: 'translateY(14px)' }, { transform: 'translateY(14px)' }], { duration: 1 }));
  const kf = []; const total = route.length * (HOLD + WALK) + 700;
  const arrive = (k, at) => {
    const n = q(`[data-k="${k}"]`); an(n.querySelector('.base'), [{ strokeWidth: 1.5 }, { strokeWidth: 5 }, { strokeWidth: 1.5 }], { delay: at, duration: 600 });
    if (!n.classList.contains('bad')) return;
    an(n.querySelector('.fill'), [{ opacity: 0 }, { opacity: 1 }], { delay: at + 80, duration: 260 });
    an(n.querySelector('.name'), [{ transform: 'translateY(14px)' }, { transform: 'none' }], { delay: at + 80, duration: 380 });
    an(n.querySelector('.flag'), [{ opacity: 0 }, { opacity: 1 }], { delay: at + 200, duration: 260 });
    an(n, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { delay: at + 60, duration: 340, easing: 'linear' });
  };
  route.forEach((r, i) => {
    kf.push([t, r.x, r.y]); arrive(r.k, t);
    if (r.side) { an(q(`[data-e="${r.k}-${r.side}"]`), [{ opacity: .18 }, { opacity: 1 }], { delay: t + 260, duration: 300 }); arrive(r.side, t + 480); }
    t += r.side ? HOLD + 420 : HOLD; kf.push([t, r.x, r.y]);
    const nx = route[i + 1]; if (nx) { an(q(`[data-e="${r.k}-${nx.k}"]`), [{ opacity: .18 }, { opacity: 1 }], { delay: t, duration: 300 }); t += WALK; }
  });
  const dur = t + 500;
  tok.animate([{ offset: 0, opacity: 0, transform: `translate(${kf[0][1]}px, ${kf[0][2]}px)` }, ...kf.map(([a, x, y]) => ({ offset: a / dur, opacity: 1, transform: `translate(${x}px, ${y}px)`, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' })), { offset: 1, opacity: 0, transform: `translate(${kf.at(-1)[1]}px, ${kf.at(-1)[2]}px)` }], { duration: dur, fill: 'both' });
}
if (!still) {
  document.querySelectorAll('.flowbox').forEach((box) => {
    const go = () => box.querySelectorAll('.flow').forEach((s) => { if (s.getClientRects().length) play(s); });
    const b = box.querySelector('.replay'); b.hidden = false; b.addEventListener('click', go);
    let away = true;
    new IntersectionObserver(([e]) => { if (e.intersectionRatio >= .55 && away) { away = false; go(); } else if (!e.isIntersecting) away = true; }, { threshold: [0, .55] }).observe(box);
  });
  // 3. The four layers step up once, as the boards did.
  const once = (sel, kf) => document.querySelectorAll(sel).forEach((el) => new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); [...el.children].forEach((c, i) => c.animate(kf(i), { duration: 620, delay: i * 90, easing: ease, fill: 'backwards' })); }, { threshold: .25 }).observe(el));
  once('.layers', (i) => [{ transform: `translateY(${48 + i * 36}px)`, opacity: .0 }, { transform: 'none', opacity: 1 }]);
  once('.depth', (i) => [{ transform: `translateX(${-24 * (i + 1)}px)`, opacity: .0 }, { transform: 'none', opacity: 1 }]);
}
