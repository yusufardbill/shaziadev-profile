# Mockup landing v3

Acuan tampilan untuk `docs/superpowers/specs/2026-12-26-landing-v3-design.md`. Bukan kode situs dan tidak ikut di-deploy.

```bash
cd design/landing-v3
npm install --no-save three@0.188.0 --prefix ../..   # hanya untuk animasi papan
zsh bundle.sh                                        # app.js + hero.js ke dist/
node build.mjs                                       # page.tpl.html + laporan-contoh.md ke index.html
python3 -m http.server 4610 --bind 127.0.0.1         # http://localhost:4610
```

- Ubah `page.tpl.html`, bukan `index.html`.
- `t-*.html` adalah gambar di permukaan papan. `node cap.mjs file://$PWD/t-ui.html t-ui.png 1000 900 2` memotretnya, lalu `x-*.webp` adalah versi kecilnya untuk web.
- Gambar diam dari Blender 5.3:
  `blender -b --python-exit-code 1 --python boards.py -- $PWD/b1.png 3000 1334 128 wide 3.7 52 13` (laptop) dan
  `blender -b --python-exit-code 1 --python boards.py -- $PWD/b2.png 1400 1640 128 tall 5.0 -30 36` (HP), lalu ubah ke `boards.webp` dan `boards-m.webp`.
- Pemeriksaan, dengan server menyala: `node hit.mjs` (papan menyentuh teks atau tidak) dan `node fall.mjs` (gerak dikurangi, tanpa JavaScript, tanpa WebGL).
