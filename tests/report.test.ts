import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderReport, type ReportMeta } from '../src/lib/report.ts';

const row = (id: string, level: string) => `<tr>\n<td>${id}</td>\n<td>Temuan ${id}</td>\n<td>${level}</td>\n</tr>`;
const html = `<h1 id="laporan">Laporan</h1>
<table>\n<thead>\n<tr>\n<th>Aplikasi</th>\n<th>Kedai</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>Cara</td>\n<td>Dari luar</td>\n</tr>\n</tbody>\n</table>
<h2 id="alur">Alur</h2>
<!-- alur -->
<h2 id="temuan">Temuan</h2>
<table>\n<thead>\n<tr>\n<th>No</th>\n<th>Temuan</th>\n<th>Bahaya</th>\n</tr>\n</thead>\n<tbody>\n${row('T1', 'Tinggi')}\n${row('T2', 'Sedang')}\n</tbody>\n</table>
<pre><code class="language-diff">- lama({ id })
+ baru({ id })
</code></pre>`;

const meta = (steps: ReportMeta['flow']['steps']): ReportMeta => ({
  file: 'laporan.md',
  tables: ['Data pemeriksaan', 'Tabel temuan'],
  levels: { Tinggi: 'high', Sedang: 'mid', Rendah: 'low' },
  flow: { flag: 'f', token: 't', alt: 'a', steps, branch: { from: 'a', key: 'b', label: 'B', finding: 'T2', level: 'mid' } },
});
const good = meta([{ key: 'a', label: 'A', finding: 'T1', level: 'high' }]);
const all = () => { const r = renderReport(html, good); return r.before + r.after; };

test('judul turun dua tingkat, tanpa id', () => {
  assert.match(all(), /<h3 class="doc-title">Laporan<\/h3>/);
  assert.match(all(), /<h4>Temuan<\/h4>/);
  assert.doesNotMatch(all(), / id=/);
});
test('dibelah di penanda', () => {
  const r = renderReport(html, good);
  assert.match(r.before, /Kedai/); assert.doesNotMatch(r.before, /T1/);
  assert.match(r.after, /T1/); assert.doesNotMatch(r.before + r.after, /<!-- alur -->/);
});
test('sel temuan diberi nama kolom', () => assert.match(all(), /<td data-l="Temuan">Temuan T1<\/td>/));
test('tingkat bahaya', () => {
  assert.match(all(), /<td data-l="Bahaya"><span class="lv lv-high">Tinggi<\/span><\/td>/);
  assert.match(all(), /<span class="lv lv-mid">Sedang<\/span>/);
});
test('baris diff', () => {
  assert.match(all(), /<pre class="diff"><code><span class="del">- lama\(\{ id \}\)<\/span><span class="add">\+ baru\(\{ id \}\)<\/span><\/code><\/pre>/);
});
test('tabel bisa digulir dan bernama', () => {
  assert.match(all(), /<div class="tw" tabindex="0" role="region" aria-label="Data pemeriksaan"><table class="meta">/);
  assert.match(all(), /<div class="tw" tabindex="0" role="region" aria-label="Tabel temuan"><table class="finds">/);
});
test('penanda hilang', () => assert.throws(() => renderReport(html.replace('<!-- alur -->', ''), good), /<!-- alur -->/));
test('nomor temuan di diagram tidak ada di tabel', () =>
  assert.throws(() => renderReport(html, meta([{ key: 'a', label: 'A', finding: 'T9', level: 'high' }])), /T9/));
test('tingkat di diagram beda dengan tabel', () =>
  assert.throws(() => renderReport(html, meta([{ key: 'a', label: 'A', finding: 'T1', level: 'mid' }])), /T1/));
