/** Jeda di atas ini berarti tab sempat ditinggal, bukan perangkat yang lambat. */
const AWAY_MS = 500;
const MIN_FPS = 24;

/** Benar kalau, setelah minimal satu detik diukur, rata-ratanya di bawah 24 gambar per detik. */
export function tooSlow(gapsMs: number[]): boolean {
  const gaps = gapsMs.filter((g) => g <= AWAY_MS);
  const total = gaps.reduce((a, b) => a + b, 0);
  return total >= 1000 && (gaps.length / total) * 1000 < MIN_FPS;
}
