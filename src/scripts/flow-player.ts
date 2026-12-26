// Animasi alur pesanan: satu pesanan berjalan melewati kotak, yang bermasalah berubah warna saat dilewati.
// Diagramnya sudah jadi di HTML (FlowDiagram.astro), jadi tanpa script ini isinya tetap lengkap.

type Stop = { key: string; x: number; y: number; side?: string };

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const START = 250; // jeda sebelum label muncul
const HOLD = 260; // berhenti di tiap kotak
const SIDE = 420; // tambahan berhenti di kotak yang punya cabang
const WALK = 420; // pindah ke kotak berikutnya

export function playFlow(svg: SVGSVGElement): void {
  svg.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  const route: Stop[] = JSON.parse(svg.dataset.route!);
  const animate = (el: Element | null, frames: Keyframe[], delay: number, duration: number, easing = EASE) =>
    el?.animate(frames, { delay, duration, easing, fill: 'both' });
  const light = (from: string, to: string, at: number) => animate(svg.querySelector(`[data-e="${from}-${to}"]`), [{ opacity: 0.18 }, { opacity: 1 }], at, 300);

  const arrive = (key: string, at: number) => {
    const node = svg.querySelector(`[data-k="${key}"]`)!;
    animate(node.querySelector('.base'), [{ strokeWidth: 1.5 }, { strokeWidth: 5 }, { strokeWidth: 1.5 }], at, 600);
    if (!node.classList.contains('bad')) return;
    animate(node.querySelector('.fill'), [{ opacity: 0 }, { opacity: 1 }], at + 80, 260);
    animate(node.querySelector('.name'), [{ transform: 'translateY(14px)' }, { transform: 'none' }], at + 80, 380);
    animate(node.querySelector('.flag'), [{ opacity: 0 }, { opacity: 1 }], at + 200, 260);
    animate(node, [0, -5, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), at + 60, 340, 'linear');
  };

  let t = START;
  const path: { at: number; x: number; y: number }[] = [];
  route.forEach((stop, i) => {
    path.push({ at: t, ...stop });
    arrive(stop.key, t);
    if (stop.side) {
      light(stop.key, stop.side, t + 260);
      arrive(stop.side, t + 480);
      t += SIDE;
    }
    t += HOLD;
    path.push({ at: t, ...stop });
    const next = route[i + 1];
    if (next) {
      light(stop.key, next.key, t);
      t += WALK;
    }
  });

  const total = t + 500;
  const place = (p: { x: number; y: number }) => `translate(${p.x}px, ${p.y}px)`;
  svg.querySelector('.token')!.animate(
    [
      { offset: 0, opacity: 0, transform: place(path[0]) },
      ...path.map((p) => ({ offset: p.at / total, opacity: 1, transform: place(p), easing: 'cubic-bezier(0.65, 0, 0.35, 1)' })),
      { offset: 1, opacity: 0, transform: place(path[path.length - 1]) },
    ],
    { duration: total, fill: 'both' },
  );
}

/** Anak-anak `parent` masuk bergantian, sekali saja, begitu bagian itu mulai terlihat. */
export function revealOnce(parent: Element, from: (i: number) => Keyframe): void {
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      [...parent.children].forEach((child, i) =>
        child.animate([{ opacity: 0, ...from(i) }, { opacity: 1, transform: 'none' }], { duration: 620, delay: i * 90, easing: EASE, fill: 'backwards' }),
      );
    },
    { rootMargin: '0px 0px -8% 0px' },
  ).observe(parent);
}
