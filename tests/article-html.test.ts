import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleHtml, excerpt } from '../src/lib/article-html.ts';

const A = 'a'.repeat(64);
const B = 'b'.repeat(64);
const pictures = new Map([[A, { src: '/artikel/gambar/aaaa.webp', width: 800, height: 450 }]]);
const html = (md: string) => articleHtml(md, pictures);
const count = (s: string, pattern: RegExp) => (s.match(pattern) ?? []).length;

test('HTML mentah di dalam kalimat tampil sebagai tulisan', async () => {
  const out = await html('Halo <b>x</b> <script>alert(1)</script>');
  assert.equal(out.trim(), '<p>Halo &lt;b&gt;x&lt;/b&gt; &lt;script&gt;alert(1)&lt;/script&gt;</p>');
});

test('HTML mentah sebagai blok tampil sebagai tulisan', async () => {
  const cases = ['<div onclick="x">blok</div>', '<img src=x onerror=alert(1)>', '<script>\nalert(1)\n</script>', '<iframe src="https://a.id"></iframe>', '<style>body{display:none}</style>'];
  for (const md of cases) {
    const out = (await html(md)).trim();
    assert.match(out, /^<p>&lt;[\s\S]*<\/p>$/, md);
    assert.equal(count(out, /<(?!\/?p>)/g), 0, out);
  }
  assert.doesNotMatch(await html('> <svg onload=alert(1)>\n\n- <svg onload=alert(1)>'), /<svg/);
});

test('tautan berbahaya tinggal tulisannya', async () => {
  const cases = [
    '[x](javascript:alert(1))', '[x](JaVaScRiPt:alert(1))', '[x](data:text/html,x)', '[x](vbscript:x)', '[x](&#106;avascript:alert(1))',
    '[x][k]\n\n[k]: javascript:alert(1)', '[x](catatan-lain)',
  ];
  for (const md of cases) assert.equal((await html(md)).trim(), '<p>x</p>', md);
  assert.equal((await html('[**x** `y`](javascript:alert(1))')).trim(), '<p>x y</p>');
});

test('tautan biasa tetap tautan', async () => {
  for (const url of ['https://a.id/b', 'http://a.id', 'mailto:a@a.id', '#bagian', '/artikel/x/']) {
    assert.equal((await html(`[x](${url})`)).trim(), `<p><a href="${url}">x</a></p>`);
  }
  assert.match(await html('<https://b.id>'), /<a href="https:\/\/b\.id">/);
});

test('gambar dari Shazydoc memakai berkas situs', async () => {
  const out = await html(`![Layar "login"](img:${A})`);
  const tag = out.match(/<img[^>]*>/)![0];
  for (const part of ['src="/artikel/gambar/aaaa.webp"', 'width="800"', 'height="450"', 'alt="Layar &quot;login&quot;"', 'loading="lazy"']) assert.ok(tag.includes(part), `${part} di ${tag}`);
  assert.match(await html(`[![x](img:${A})](https://a.id)`), /<a href="https:\/\/a\.id"><img [^>]*aaaa\.webp/);
});

test('gambar lain tinggal keterangannya', async () => {
  for (const src of [`img:${B}`, 'https://a.id/x.png', 'img:x', 'https://a.id/%zz.png', '/x.png', '%']) assert.equal((await html(`![Alt](${src})`)).trim(), '<p>Alt</p>', src);
  assert.equal((await html('![Alt][k]\n\n[k]: https://a.id/%zz.png')).trim(), '<p>Alt</p>');
});

test('kotak catatan mendapat label', async () => {
  const labels = { NOTE: 'Catatan', TIP: 'Tips', IMPORTANT: 'Penting', WARNING: 'Awas', CAUTION: 'Bahaya' };
  for (const [key, label] of Object.entries(labels)) {
    const out = await html(`> [!${key}]\n> isi **tebal**\n>\n> lagi`);
    assert.ok(out.includes(`<blockquote class="note note--${key.toLowerCase()}">`), out);
    assert.ok(out.includes(`<p class="note__label">${label}</p>`), out);
    assert.match(out, /<p>isi <strong>tebal<\/strong><\/p>/);
    assert.match(out, /<p>lagi<\/p>/);
    assert.ok(!out.includes('[!'));
  }
  assert.match(await html('> [!TIP]  \n> **isi** ini'), /note__label">Tips<\/p>\s*<p>\s*<strong>isi<\/strong> ini<\/p>/);
  assert.match(await html('> [!TIP]\n>\n> - satu'), /note__label">Tips<\/p>\s*<ul>/);
});

test('isi kotak catatan tetap aman', async () => {
  const out = await html('> [!NOTE]\n> Halo <script>alert(1)</script> [x](javascript:1) [y](https://a.id)\n>\n> | a |\n> |---|\n> | 1 |');
  assert.match(out, /&lt;script&gt;/);
  assert.doesNotMatch(out, /<script|javascript:/);
  assert.match(out, /<a href="https:\/\/a\.id">y<\/a>/);
  assert.match(out, /class="tw"/);
});

test('kutipan biasa dibiarkan', async () => {
  assert.match(await html('> [!LAIN]\n> isi'), /<blockquote>\s*<p>\[!LAIN\]\s+isi<\/p>/);
  assert.match(await html('> isi'), /<blockquote>\s*<p>isi<\/p>/);
  assert.match(await html('> [!NOTE] sebaris'), /<blockquote>\s*<p>\[!NOTE\] sebaris/);
});

test('tabel bisa digeser sendiri', async () => {
  const out = await html('| a | b |\n|---|--:|\n| 1 | 2 |');
  assert.match(out, /<div class="tw" tabindex="0" role="region" aria-label="Tabel"><table>/);
  assert.match(out, /<\/table>\s*<\/div>/);
});

test('blok diff memakai kelas baris', async () => {
  const out = await html('```diff\n- a < b\n+ c\n\n d\n```');
  assert.equal(out.trim(), '<pre class="diff" tabindex="0"><code><span class="del">- a &lt; b</span><span class="add">+ c</span><span></span><span> d</span></code></pre>');
});

test('blok mermaid menyimpan sumbernya', async () => {
  const out = await html('```mermaid\nflowchart TD\n  A["<b>x</b>"] --> B\n```');
  assert.match(out, /^<pre class="mermaid" tabindex="0">flowchart TD\n {2}A\["&lt;b&gt;x&lt;\/b&gt;"\] --&gt; B<\/pre>/);
});

test('kode berwarna, dan bahasa asing tidak menggagalkan', async () => {
  assert.match(await html('```js\nconst a = "<b>";\n```'), /<pre class="astro-code[^>]*tabindex="0"[\s\S]*<span style="color:/);
  assert.match(await html('```bahasaaneh\nhalo <b>\n```'), /<pre class="astro-code[\s\S]*halo &#x3C;b>|halo &lt;b&gt;/);
  assert.match(await html('```\npolos\n```'), /polos/);
});

test('judul: hanya halaman yang punya h1', async () => {
  const out = await html('# Satu\n\n## Dua\n\n## Dua\n\nTiga\n====');
  assert.doesNotMatch(out, /<h1/);
  assert.match(out, /<h2 id="satu">Satu<\/h2>/);
  const ids = [...out.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, 4);
});

test('daftar periksa', async () => {
  const out = await html('- [x] sudah\n- [ ] belum');
  assert.equal(count(out, /<input type="checkbox"[^>]* disabled/g), 2);
  assert.equal(count(out, / checked/g), 1);
});

test('catatan kaki berbahasa Indonesia', async () => {
  const out = await html('Isi[^1].\n\n[^1]: Sumber.');
  assert.match(out, />Catatan kaki</);
  assert.doesNotMatch(out, /Footnotes|Back to reference/);
});

test('garis di awal artikel bukan data', async () => {
  assert.match(await html('---\n\nIsi\n\n---\n\nLagi'), /<hr>[\s\S]*Isi[\s\S]*<hr>[\s\S]*Lagi/);
});

test('tanda baca tidak diubah, supaya perintah bisa disalin', async () => {
  assert.equal((await html(`Pakai --force "sekarang"... <a href='x'>`)).trim(), `<p>Pakai --force "sekarang"... &lt;a href='x'&gt;</p>`);
});

test('cuplikan diambil dari paragraf pertama', async () => {
  const cut = async (md: string, max?: number) => excerpt(await html(md), max);
  assert.equal(await cut(`## Judul\n\n![Alt](img:${A})\n\n> [!TIP]\n> bukan ini\n\nHalo **kamu** & \`<b>\` [di sini](https://a.id).\nLanjut\n\nKedua`), 'Halo kamu & <b> di sini. Lanjut');
  const long = await cut('kata '.repeat(100));
  assert.ok(long.length <= 155 && long.endsWith('kata…'), long);
  assert.equal(await cut('satu dua tiga', 9), 'satu dua…');
  assert.equal(await cut('## Hanya judul'), '');
  assert.equal(await cut(`![Layar A > B](img:${A}) Halo dunia`), 'Halo dunia');
});
