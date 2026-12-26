// Pintu masuk script beranda. Tanpa script ini halaman tetap lengkap: gambar diam dan diagram jadi.
import type { BoardsHandle } from './boards';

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
  try {
    const { createBoards } = await import('./boards');
    boards = await createBoards(el, JSON.parse(el.dataset.textures!), JSON.parse(el.dataset.labels!));
    if (!root.classList.contains('boards-wait')) return backToStill();
    root.classList.replace('boards-wait', 'boards-live-on');
    el.addEventListener('webglcontextlost', backToStill, { once: true });
    // Susunan papan berbeda untuk layar lebar dan tegak.
    matchMedia('(max-width: 60rem)').addEventListener('change', backToStill, { once: true });
    boards.play();
  } catch {
    backToStill();
  }
}
if (canvas && root.classList.contains('boards-wait')) startBoards(canvas);
