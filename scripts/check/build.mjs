// Membangun situs tanpa menahan proses ini, karena API tiruan jalan di proses yang sama.
import { spawn } from 'node:child_process';

export async function buildSite({ outDir, env = {} } = {}) {
  const args = ['node_modules/astro/bin/astro.mjs', 'build', ...(outDir ? ['--outDir', outDir] : [])];
  const child = spawn(process.execPath, args, { env: { ...process.env, SHAZYDOC_REQUIRED: '', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  for (const s of [child.stdout, child.stderr]) s.on('data', (d) => (output += d));
  const status = await new Promise((done) => child.on('close', done));
  return { status, output };
}
