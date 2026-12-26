import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tooSlow } from '../src/lib/pace.ts';

test('lancar', () => assert.equal(tooSlow(Array(60).fill(16.7)), false));
test('lambat', () => assert.equal(tooSlow(Array(10).fill(100)), true));
test('belum satu detik', () => assert.equal(tooSlow(Array(5).fill(100)), false));
test('jeda pindah tab diabaikan', () => assert.equal(tooSlow([5000, ...Array(60).fill(16.7)]), false));
