import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutFlow, type Flow, type FlowLayout } from '../src/lib/flow.ts';

const flow: Flow = {
  flag: 'perlu diperbaiki', token: 'Pesanan', alt: 'x',
  steps: ['login', 'buat', 'bayar', 'lunas', 'detail', 'dapur'].map((key) => ({ key, label: key })),
  branch: { from: 'detail', key: 'db', label: 'Database' },
};
const at = (l: FlowLayout, k: string) => { const n = l.nodes.find((x) => x.key === k)!; return [n.x, n.y]; };
const edge = (l: FlowLayout, a: string, b: string) => l.edges.find((e) => e.from === a && e.to === b)?.d;

test('diagram lebar', () => {
  const l = layoutFlow(flow, 'wide');
  assert.equal(l.viewBox, '-6 -4 1224 252');
  assert.deepEqual(at(l, 'dapur'), [1040, 26]);
  assert.deepEqual(at(l, 'db'), [832, 162]);
  assert.equal(edge(l, 'login', 'buat'), 'M172 64H204');
  assert.equal(edge(l, 'detail', 'db'), 'M918 102V158');
  assert.deepEqual(l.route.find((r) => r.key === 'detail'), { key: 'detail', x: 918, y: 24, side: 'db' });
});

test('diagram tegak', () => {
  const l = layoutFlow(flow, 'tall');
  assert.equal(l.viewBox, '-6 -4 392 732');
  assert.deepEqual(at(l, 'dapur'), [208, 518]);
  assert.deepEqual(at(l, 'db'), [0, 642]);
  assert.equal(edge(l, 'login', 'buat'), 'M86 98V142');
  assert.equal(edge(l, 'detail', 'dapur'), 'M172 556H204');
  assert.equal(edge(l, 'detail', 'db'), 'M86 594V638');
});

test('jalur melewati semua langkah, cabang tidak ikut jalur', () => {
  assert.deepEqual(layoutFlow(flow, 'tall').route.map((r) => r.key), ['login', 'buat', 'bayar', 'lunas', 'detail', 'dapur']);
});
