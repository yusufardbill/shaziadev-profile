// Membuat semua gambar papan di src/assets/landing/ dari HTML di folder ini, untuk dua bahasa.
// Jalankan dari mana saja: node design/landing-v3/images.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../src/assets/landing');
const blender = process.env.BLENDER || '/Applications/Blender.app/Contents/MacOS/Blender';
const MAX_STILL = 250 * 1024;

const shoot = (html, png) => execFileSync('node', [path.join(here, 'cap.mjs'), pathToFileURL(html).href, png, '1000', '900', '2']);
const texture = (png, webp) => sharp(png).resize(1400).webp({ quality: 88 }).toFile(webp);

async function still(png, webp) {
  for (let quality = 88; quality >= 50; quality -= 4) {
    const file = await sharp(png).webp({ quality, alphaQuality: 80, effort: 6 }).toBuffer();
    if (file.length <= MAX_STILL) return fs.writeFileSync(webp, file);
  }
  throw new Error(`${webp} tidak bisa dibuat di bawah ${MAX_STILL} byte`);
}

for (const lang of ['id', 'en']) {
  const src = lang === 'id' ? here : path.join(here, lang);
  const dest = path.join(out, lang);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'papan-'));
  fs.mkdirSync(dest, { recursive: true });
  const at = (f) => path.join(tmp, f);

  for (const name of ['ui', 'code', 'db']) shoot(path.join(src, `t-${name}.html`), at(`t-${name}.png`));
  // Di animasi, baris yang salah baru menyala setelah garis pemeriksa lewat, jadi ada versi polosnya.
  fs.writeFileSync(at('plain.html'), fs.readFileSync(path.join(src, 't-code.html'), 'utf8').replace('class=b', 'class=n'));
  shoot(at('plain.html'), at('plain.png'));

  await texture(at('t-ui.png'), path.join(dest, 'ui.webp'));
  await texture(at('plain.png'), path.join(dest, 'code.webp'));
  await texture(at('t-db.png'), path.join(dest, 'db.webp'));
  if (lang === 'id') {
    // Baris ini sama di dua bahasa.
    const strip = await sharp(at('t-code.png')).extract({ left: 0, top: 810, width: 2000, height: 120 }).toBuffer();
    await sharp(strip).resize(1400).webp({ quality: 90 }).toFile(path.join(out, 'bad.webp'));
  }

  for (const [file, args] of [
    ['still', ['3000', '1334', '128', 'wide', '3.7', '52', '13']],
    ['still-tall', ['1400', '1640', '128', 'tall', '5.0', '-30', '36']],
  ]) {
    execFileSync(blender, ['-b', '--python-exit-code', '1', '--python', path.join(here, 'boards.py'), '--', at(`${file}.png`), ...args], {
      env: { ...process.env, BOARD_LANG: lang, BOARD_TEX: tmp },
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    await still(at(`${file}.png`), path.join(dest, `${file}.webp`));
    console.log(lang, file);
  }
  fs.rmSync(tmp, { recursive: true });
}
