import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOpening, withoutTitle } from '../src/lib/article-text.ts';

// Shazydoc mengisi ringkasan kosong dengan 160 huruf pertama tulisan (internal/core/derive.go).
const body = `![Layar](img:${'a'.repeat(64)})

Pelanggan membuka pesanannya di \`/pesanan/1042\`. Lalu ia **iseng** mengganti [angkanya](https://a.id/x) jadi user_id lain.

> [!TIP]
> Buat dua akun.

\`\`\`js
const rahasia = 1;
\`\`\`

## Langkah

1. Satu
- [ ] Dua`;

test('awal tulisan yang terpotong dikenali', () => {
  const all = 'Layar Pelanggan membuka pesanannya di /pesanan/1042. Lalu ia iseng mengganti angkanya jadi user_id lain. Buat dua akun. Langkah Satu Dua';
  for (const n of [all.length, 100, 47]) assert.ok(isOpening(all.slice(0, n), body), all.slice(0, n));
});
test('ringkasan tulisan sendiri dibiarkan', () => {
  for (const s of ['Login sudah benar, tapi alamatnya bisa ditebak.', 'Pelanggan membuka pesanannya, lalu apa?', 'const rahasia']) assert.ok(!isOpening(s, body), s);
});
test('ringkasan kosong dihitung awal tulisan', () => assert.ok(isOpening('', body)));

test('baris pertama yang sama dengan judul dibuang', () => {
  assert.equal(withoutTitle('Judul **saya**\n\nIsi', 'Judul saya'), 'Isi');
  assert.equal(withoutTitle('\n## Judul saya\nIsi', 'Judul saya'), 'Isi');
  assert.equal(withoutTitle('Judul saya bagus\n\nIsi', 'Judul saya'), 'Judul saya bagus\n\nIsi');
  assert.equal(withoutTitle('```\nJudul\n```', 'Judul'), '```\nJudul\n```');
  assert.equal(withoutTitle('', '???'), '');
  assert.equal(withoutTitle('---\nIsi', '???'), '---\nIsi');
});
