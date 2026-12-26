// Membangun situs dalam berbagai keadaan Shazydoc, ke folder sementara.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { check } from './helpers.mjs';
import { buildSite } from './build.mjs';
import { ids, samples, startFake, TOKEN } from './fake-shazydoc.mjs';

const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));

check('articles-build', async () => {
  const bad = [];
  async function run(name, { fake = {}, env = {} }, look) {
    const outDir = mkdtempSync(join(tmpdir(), 'artikel-'));
    const server = await startFake(fake);
    try {
      const { status, output } = await buildSite({ outDir, env: { SHAZYDOC_API: server.api, SHAZYDOC_TOKEN: TOKEN, ...env } });
      if (output.includes(TOKEN)) bad.push(`${name}: token muncul di keluaran build`);
      await look({ status, output, outDir, say: (m) => bad.push(`${name}: ${m}`) });
    } finally {
      server.close();
      rmSync(outDir, { recursive: true, force: true });
    }
  }
  const mustFail = (pattern) => ({ status, output, say }) => {
    if (status === 0) say('build harusnya gagal');
    if (!pattern.test(output)) say(`sebabnya tidak disebut: ${output.slice(-300)}`);
  };

  await run('normal', {}, async ({ status, output, outDir, say }) => {
    if (status !== 0) return say(output.slice(-500));
    for (const f of files(outDir)) if (readFileSync(f).includes(TOKEN)) say(`token ada di ${f}`);
    const size = async (id, ext, options) => {
      const file = join(outDir, 'artikel/gambar', id.slice(0, 16) + ext);
      if (!existsSync(file)) return say(`${file} tidak ada`);
      const m = await sharp(file, options).metadata();
      return `${m.format} ${m.width}x${m.pageHeight ?? m.height} ${m.pages ?? 1}`;
    };
    for (const [got, want] of [
      [await size(ids.wide, '.webp'), 'webp 1600x600 1'],
      [await size(ids.small, '.webp'), 'webp 300x200 1'],
      [await size(ids.moving, '.gif', { animated: true }), 'gif 120x80 2'],
      [await size(ids.cover, '-og.jpg'), 'jpeg 1200x630 1'],
    ]) if (got !== want) say(`gambar ${got}, harusnya ${want}`);
    if (existsSync(join(outDir, 'artikel/gambar', `${ids.wide.slice(0, 16)}-og.jpg`))) say('gambar pratinjau dibuat untuk yang bukan sampul');
  });
  await run('rekaman panjang', { fake: { articles: [{ ...samples[2], use: [ids.recording], content_md: `![Rekaman](img:${ids.recording})` }] } }, ({ status, output, outDir, say }) => {
    if (status !== 0) return say(output.slice(-500));
    const html = readFileSync(join(outDir, 'artikel', samples[2].slug, 'index.html'), 'utf8');
    if (!html.includes(`${ids.recording.slice(0, 16)}.gif" alt="Rekaman" width="1280" height="800"`)) say('GIF tidak tampil');
  });
  await run('gambar 404', { fake: { fail: (p) => (p === `/images/${ids.wide}` ? 404 : undefined) } }, mustFail(/404/));
  await run('daftar 403', { fake: { fail: (p) => (p === '/articles' ? 403 : undefined) } }, mustFail(/403/));
  await run('token kosong, wajib', { env: { SHAZYDOC_TOKEN: '', SHAZYDOC_REQUIRED: '1' } }, mustFail(/SHAZYDOC_TOKEN/));
  await run('gambar rusak', { fake: { articles: [{ ...samples[2], use: [ids.broken] }] } }, mustFail(/gambar/i));

  const none = ({ status, output, outDir, say }) => {
    if (status !== 0) return say(output.slice(-500));
    if (existsSync(join(outDir, 'artikel'))) say('folder artikel ada');
    for (const f of files(outDir)) if (/\.(html|xml|txt)$/.test(f) && readFileSync(f, 'utf8').includes('/artikel')) say(`${f} menyebut /artikel`);
    if (!existsSync(join(outDir, 'sitemap.xml'))) say('sitemap tidak dibuat');
  };
  await run('nol artikel', { fake: { articles: [] } }, none);
  await run('token kosong', { env: { SHAZYDOC_TOKEN: '' } }, (r) => {
    none(r);
    if (!/SHAZYDOC_TOKEN kosong/.test(r.output)) r.say('tidak ada peringatan');
  });
  return bad;
}, { needsDist: true });
