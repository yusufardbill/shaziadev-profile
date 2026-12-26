// Menjaga dua bahasa tetap sejajar: kunci, panjang daftar, dan tidak ada teks kosong.
export function assertSameShape(a: unknown, b: unknown, path = ''): void {
  const fail = (at: string): never => {
    throw new Error(`Teks tidak lengkap: ${at || '(akar)'}`);
  };
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) fail(path);
  if (typeof a === 'string') {
    if (!a.trim() || !(b as string).trim()) fail(path);
    return;
  }
  if (a === null || b === null || typeof a !== 'object') fail(path);
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) {
    const at = path ? `${path}.${key}` : key;
    if (!(key in x) || !(key in y)) fail(at);
    assertSameShape(x[key], y[key], at);
  }
}
