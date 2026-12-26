import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://shaziadev.id',
  trailingSlash: 'ignore',
  // Blok diff di laporan contoh diwarnai sendiri (src/lib/report.ts).
  markdown: { syntaxHighlight: false },
});
