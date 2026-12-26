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
- `node images.mjs` membuat ulang semua gambar papan yang dipakai situs (`src/assets/landing/`) untuk dua bahasa. Butuh Google Chrome dan Blender 5.3, dan makan waktu sekitar 5 menit. Teks Indonesia ada di `t-*.html`, Inggris di `en/t-*.html`.
- Pemeriksaan, dengan server menyala: `node hit.mjs` (papan menyentuh teks atau tidak) dan `node fall.mjs` (gerak dikurangi, tanpa JavaScript, tanpa WebGL).
