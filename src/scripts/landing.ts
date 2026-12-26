// Pintu masuk script beranda. Tanpa script ini halaman tetap lengkap: gambar diam dan diagram jadi.
import type { BoardsHandle } from './boards';
import { playFlow, revealOnce } from './flow-player';

const root = document.documentElement;

// 1. Papan di layar pertama.
// Kelas boards-wait dipasang script inline di Landing.astro kalau perangkat boleh memakai 3D, dan dicabut
// setelah 4 detik. Selama kelas itu ada, tempat papan masih kosong dan 3D boleh masuk. Sesudahnya tidak.
const canvas = document.querySelector<HTMLCanvasElement>('.boards-live');

async function startBoards(el: HTMLCanvasElement) {
  let boards: BoardsHandle | undefined;
  const backToStill = () => {
    root.classList.remove('boards-wait', 'boards-live-on');
    boards?.stop();
    boards = undefined;
  };
  // Dipasang sebelum memuat, karena keduanya juga bisa terjadi selagi papan disiapkan.
  el.addEventListener('webglcontextlost', backToStill, { once: true });
  // Susunan papan berbeda untuk layar lebar dan tegak.
  matchMedia('(max-width: 60rem)').addEventListener('change', backToStill, { once: true });
  try {
    const { createBoards } = await import('./boards');
    boards = await createBoards(el, JSON.parse(el.dataset.textures!), JSON.parse(el.dataset.labels!));
    if (!root.classList.contains('boards-wait')) return backToStill();
    root.classList.replace('boards-wait', 'boards-live-on');
    boards.play();
  } catch {
    backToStill();
  }
}
if (canvas && root.classList.contains('boards-wait')) startBoards(canvas);

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // 2. Alur pesanan: jalan tiap kali diagramnya masuk layar, atau saat tombolnya ditekan.
  const box = document.querySelector<HTMLElement>('.flowbox');
  const replay = box?.querySelector<HTMLButtonElement>('.replay');
  if (box && replay) {
    const play = () =>
      box.querySelectorAll<SVGSVGElement>('.flow').forEach((svg) => {
        if (svg.getClientRects().length) playFlow(svg);
      });
    replay.hidden = false;
    replay.addEventListener('click', play);
    let away = true;
    new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.55 && away) {
          away = false;
          play();
        } else if (!entry.isIntersecting) away = true;
      },
      { threshold: [0, 0.55] },
    ).observe(box);
  }

  // 3. Empat lapisan dan tiga cara pengecekan.
  const layers = document.querySelector('.layers');
  const depth = document.querySelector('.depth');
  if (layers) revealOnce(layers, (i) => ({ transform: `translateY(${48 + i * 36}px)` }));
  if (depth) revealOnce(depth, (i) => ({ transform: `translateX(${-24 * (i + 1)}px)` }));
}
