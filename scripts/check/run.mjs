// npm run check                      bangun situs, lalu jalankan semua cek
// npm run check -- anchors flow      hanya cek tertentu
// npm run check -- --base <URL>      periksa situs yang sudah tayang, tanpa build
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createServer } from 'node:net';
import { buildSite } from './build.mjs';
import { startFake, TOKEN } from './fake-shazydoc.mjs';
import { checks, closeBrowsers, closePages, sleep, state } from './helpers.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--base');
if (at >= 0) {
  state.base = args.splice(at, 2)[1].replace(/\/$/, '');
  state.live = true;
}

for (const f of readdirSync(new URL('.', import.meta.url))) {
  if (f.endsWith('.mjs') && !['run.mjs', 'helpers.mjs', 'build.mjs', 'fake-shazydoc.mjs'].includes(f)) await import(`./${f}`);
}
const unknown = args.filter((a) => !checks.has(a));
if (unknown.length) throw new Error(`Cek tidak dikenal: ${unknown}. Yang ada: ${[...checks.keys()]}`);

let server;
if (!state.live) {
  const fake = await startFake();
  const { status, output } = await buildSite({ env: { SHAZYDOC_API: fake.api, SHAZYDOC_TOKEN: TOKEN } });
  fake.close();
  if (status !== 0) {
    console.error(output);
    process.exit(1);
  }
  const port = await new Promise((r) => {
    const s = createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); });
  });
  state.base = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--host', '127.0.0.1', '--port', String(port), '--ignore-lock'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    if (await fetch(state.base).then((r) => r.ok, () => false)) break;
    await sleep(200);
  }
}

let failed = 0;
try {
  for (const [name, { fn, needsDist }] of checks) {
    if (args.length && !args.includes(name)) continue;
    if (needsDist && state.live) { console.log(`lewat ${name} (hanya untuk build lokal)`); continue; }
    let problems;
    try { problems = await fn(); } catch (e) { problems = [`berhenti: ${e.message}`]; }
    await closePages();
    console.log(`${problems.length ? 'GAGAL' : 'ok   '} ${name}`);
    for (const p of problems) console.log(`      ${p}`);
    if (problems.length) failed++;
  }
} finally {
  await closeBrowsers();
  server?.kill();
}
console.log(failed ? `${failed} cek gagal` : 'semua cek lolos');
process.exit(failed ? 1 : 0);
