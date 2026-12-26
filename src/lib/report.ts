// HTML hasil Markdown menjadi HTML laporan: judul disesuaikan, tabel diberi nama, diagram diberi tempat.
import type { Flow, Level } from './flow.ts';

export interface ReportMeta {
  file: string;
  flow: Flow;
  /** Kata di kolom bahaya dan tingkatnya, mis. { Tinggi: 'high' }. */
  levels: Record<string, Level>;
  /** Nama tabel untuk pembaca layar: data pemeriksaan, lalu temuan. */
  tables: [string, string];
}

const MARK = '<!-- alur -->';
const cells = (html: string, tag: 'th' | 'td') => [...html.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]);

export function renderReport(source: string, meta: ReportMeta): { before: string; after: string } {
  if (!source.includes(MARK)) throw new Error(`Penanda ${MARK} tidak ada di ${meta.file}`);

  let html = source
    .replace(/<h1[^>]*>/g, '<h3 class="doc-title">').replace(/<\/h1>/g, '</h3>')
    .replace(/<h2[^>]*>/g, '<h4>').replace(/<\/h2>/g, '</h4>')
    .replace(/<pre[^>]*><code class="language-diff">([\s\S]*?)<\/code><\/pre>/g, (_, body: string) => {
      const lines = body.trimEnd().split('\n').map((l) => `<span class="${l.startsWith('-') ? 'del' : 'add'}">${l}</span>`);
      return `<pre class="diff"><code>${lines.join('')}</code></pre>`;
    });

  const found = new Map<string, Level>();
  let index = 0;
  html = html.replace(/<table>([\s\S]*?)<\/table>/g, (_, body: string) => {
    const isFindings = index === 1;
    const name = meta.tables[index++];
    if (isFindings) {
      const heads = cells(body, 'th');
      body = body.replace(/<tr>((?:(?!<\/tr>)[\s\S])*?<td>[\s\S]*?)<\/tr>/g, (row) => {
        const values = cells(row, 'td');
        const level = values.map((v) => meta.levels[v]).find(Boolean);
        if (level) found.set(values[0], level);
        let c = 0;
        return row.replace(/<td>([\s\S]*?)<\/td>/g, (_m, v: string) => {
          const lv = meta.levels[v];
          return `<td data-l="${heads[c++]}">${lv ? `<span class="lv lv-${lv}">${v}</span>` : v}</td>`;
        });
      });
    }
    return `<div class="tw" tabindex="0" role="region" aria-label="${name}"><table class="${isFindings ? 'finds' : 'meta'}">${body}</table></div>`;
  });

  for (const n of [...meta.flow.steps, meta.flow.branch]) {
    if (!n.finding) continue;
    const level = found.get(n.finding);
    if (!level) throw new Error(`Diagram menyebut ${n.finding}, tapi tidak ada di tabel temuan ${meta.file}`);
    if (level !== n.level) throw new Error(`Tingkat ${n.finding} di diagram (${n.level}) beda dengan tabel (${level}) di ${meta.file}`);
  }

  const [before, after] = html.split(MARK);
  return { before, after };
}
