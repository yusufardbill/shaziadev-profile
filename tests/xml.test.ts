import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeXml, jsonForScript } from '../src/lib/xml.ts';

test('tanda khusus XML diganti, karakter kontrol dibuang', () => {
  assert.equal(escapeXml('<a & "b">\u0001'), '&lt;a &amp; &quot;b&quot;&gt;');
  assert.equal(escapeXml("baris\nbaru\t'x' \u000b\ufffe😀"), 'baris\nbaru\t&#39;x&#39; 😀');
});
test('emoji yang terpotong dibuang', () => assert.equal(escapeXml('a\ud83db'), 'ab'));

test('data di dalam <script> tidak bisa menutupnya', () => {
  const text = jsonForScript({ a: '</script><!-- \u2028' });
  assert.doesNotMatch(text, /[<\u2028]/);
  assert.deepEqual(JSON.parse(text), { a: '</script><!-- \u2028' });
});
