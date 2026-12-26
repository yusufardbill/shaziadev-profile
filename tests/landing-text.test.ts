import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertSameShape } from '../src/data/shape.ts';
import { landing, type LandingText } from '../src/data/landing.ts';
import { products } from '../src/data/site.ts';

test('bentuk sama lolos', () => assert.doesNotThrow(() => assertSameShape({ a: ['x'] }, { a: ['y'] })));
test('kunci hilang disebut', () => assert.throws(() => assertSameShape({ a: { b: 'x' } }, { a: {} }), /a\.b/));
test('kunci lebih di bahasa kedua disebut', () => assert.throws(() => assertSameShape({}, { c: 'x' }), /c/));
test('panjang daftar beda disebut', () => assert.throws(() => assertSameShape({ p: ['x', 'y'] }, { p: ['x'] }), /p/));
test('teks kosong ditolak', () => assert.throws(() => assertSameShape({ a: 'x' }, { a: '' }), /a/));

test('judul', () => {
  assert.equal(landing.id.hero.title.join(' '), 'Yakin Aplikasimu Aman Sebelum Release?');
  assert.equal(landing.en.hero.title.join(' '), 'Sure Your App Is Safe Before Release?');
});

test('pesan WhatsApp', () => {
  const said = (u: string) => new URL(u).searchParams.get('text');
  const all = (l: LandingText) => [l.waCheck, l.services.main.wa, ...l.services.others.map((o) => o.wa)].map(said);
  assert.deepEqual(all(landing.id), [
    'Halo Shazia Dev, mau minta pre-launch check.',
    'Halo Shazia Dev, mau tanya harga pre-launch check.',
    'Halo Shazia Dev, mau tanya harga review kode dan keamanan.',
    'Halo Shazia Dev, mau tanya harga setup dan rawat server.',
  ]);
  assert.deepEqual(all(landing.en), [
    "Hi Shazia Dev, I'd like a pre-launch check.",
    'Hi Shazia Dev, what does a pre-launch check cost?',
    'Hi Shazia Dev, what does a code and security review cost?',
    'Hi Shazia Dev, what does server setup and care cost?',
  ]);
});

test('sapaan Indonesia', () =>
  assert.doesNotMatch(decodeURIComponent(JSON.stringify(landing.id)), /\b(saya|anda)\b/i));
test('urutan produk', () => assert.deepEqual(products.map((p) => p.slug), ['shazydoc', 'latihskd', 'toolbox']));
