// Menggambar diagram Mermaid di artikel. Hanya dimuat di halaman yang punya diagram.
// Sumbernya sudah tampil sebagai teks, dan baru diganti kalau gambarnya jadi.
async function draw() {
  const { default: mermaid } = await import('mermaid');
  const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const ink = token('--color-ink');
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    theme: 'base',
    themeVariables: {
      fontFamily: token('--font-body'),
      fontSize: '17px',
      primaryColor: token('--color-diagram'),
      primaryBorderColor: ink,
      primaryTextColor: ink,
      lineColor: ink,
      edgeLabelBackground: token('--color-diagram-label'),
    },
    themeCSS: '.node rect, .node polygon { filter: none !important; } .nodeLabel, .edgeLabel { font-weight: 700; }',
    // Ukuran asli: diagram lebar digeser di kotaknya, bukan dikecilkan sampai tidak terbaca.
    flowchart: { curve: 'linear', padding: 16, useMaxWidth: false },
    sequence: { useMaxWidth: false },
  });
  // Mermaid mengukur tulisannya, jadi fontnya harus sudah ada.
  await document.fonts.load(`700 17px ${token('--font-body')}`).catch(() => {});

  for (const [i, box] of document.querySelectorAll<HTMLElement>('pre.mermaid').entries()) {
    try {
      const { svg } = await mermaid.render(`diagram-${i}`, box.textContent!);
      box.innerHTML = svg;
    } catch (e) {
      console.warn('Diagram tidak bisa digambar:', e);
    }
  }
}

draw().catch(() => {});
