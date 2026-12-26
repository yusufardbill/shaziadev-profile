// Markdown artikel menjadi HTML yang aman dipasang di halaman.
// Isinya datang dari luar repo, jadi yang lolos hanya yang dikenal: HTML mentah
// menjadi tulisan, tautan dan gambar asing tinggal teksnya.

import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';

export interface Picture {
  src: string;
  width: number;
  height: number;
}

const LABELS: Record<string, string> = { NOTE: 'Catatan', TIP: 'Tips', IMPORTANT: 'Penting', WARNING: 'Awas', CAUTION: 'Bahaya' };
const NOTE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|$)/i;
const LINK = /^(?:https?:|mailto:|#|\/)/i;

const text = (value: string) => ({ type: 'text', value });
const element = (tagName: string, properties: object, children: object[]) => ({ type: 'element', tagName, properties, children });

const images = (pictures: Map<string, Picture>) => (url: unknown) => (typeof url === 'string' && url.startsWith('img:') ? pictures.get(url.slice(4)) : undefined);

function beforeHtml(pictures: Map<string, Picture>): any {
  const find = images(pictures);
  return {
    name: 'artikel-markdown',
    // h1 sudah dipakai judul halaman.
    heading(node: any, ctx: any) {
      if (node.depth === 1) ctx.setField(node, 'depth', 2);
    },
    // Sebelum perender membaca alamatnya, karena alamat yang rusak membuatnya berhenti.
    image(node: any, ctx: any) {
      if (!find(node.url)) ctx.replaceNode(node, text(node.alt ?? ''));
    },
  };
}

function onHtml(pictures: Map<string, Picture>): any {
  const find = images(pictures);
  const visit: Record<string, (node: any, ctx: any) => void> = {
    a(node, ctx) {
      if (!LINK.test(node.properties.href ?? '')) ctx.replaceNode(node, text(ctx.textContent(node)));
    },
    img(node, ctx) {
      const picture = find(node.properties.src);
      if (!picture) return ctx.replaceNode(node, text(node.properties.alt ?? ''));
      for (const [key, value] of Object.entries({ ...picture, loading: 'lazy' })) ctx.setProperty(node, key, value);
    },
    table(node, ctx) {
      ctx.wrapNode(node, element('div', { className: ['tw'], tabIndex: 0, role: 'region', ariaLabel: 'Tabel' }, []));
    },
    blockquote(node, ctx) {
      const p = node.children.find((c: any) => c.type === 'element');
      const first = p?.tagName === 'p' && p.children[0];
      const mark = first?.type === 'text' && first.value.match(NOTE);
      const alone = mark && first.value === mark[0] && !mark[0].endsWith('\n');
      const next = p?.children[1];
      // "[!TIP] **teks**" di baris yang sama bukan kotak catatan. Dua spasi di belakangnya masih.
      if (!mark || (alone && next && next.tagName !== 'br')) return;
      const key = mark[1].toUpperCase();
      ctx.setProperty(node, 'className', ['note', `note--${key.toLowerCase()}`]);
      if (alone && !next) ctx.removeNode(p);
      else ctx.setField(first, 'value', first.value.slice(mark[0].length));
      if (alone && next) ctx.removeNode(next);
      ctx.prependChild(node, element('p', { className: ['note__label'] }, [text(LABELS[key])]));
    },
    pre(node, ctx) {
      const lang = node.children[0]?.properties?.className?.[0];
      const source = ctx.textContent(node).replace(/\n$/, '');
      if (lang === 'language-mermaid') ctx.replaceNode(node, element('pre', { className: ['mermaid'], tabIndex: 0 }, [text(source)]));
      if (lang === 'language-diff') {
        const lines = source.split('\n').map((line: string) => {
          const kind = { '-': 'del', '+': 'add' }[line[0]];
          return element('span', kind ? { className: [kind] } : {}, line ? [text(line)] : []);
        });
        ctx.replaceNode(node, element('pre', { className: ['diff'], tabIndex: 0 }, [element('code', {}, lines)]));
      }
    },
  };
  return {
    name: 'artikel-html',
    raw(node: any, ctx: any) {
      const parent = ctx.parent(node);
      const block = parent.type === 'root' || parent.tagName === 'blockquote';
      const plain = text(node.value.trim());
      ctx.replaceNode(node, block ? element('p', {}, [plain]) : text(node.value));
    },
    element: { filter: Object.keys(visit), visit: (node: any, ctx: any) => visit[node.tagName](node, ctx) },
  };
}

export async function articleHtml(markdown: string, pictures: Map<string, Picture>): Promise<string> {
  const processor = await createSatteriMarkdownProcessor({
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'diff'] },
    shikiConfig: { theme: 'github-light-high-contrast' },
    features: {
      frontmatter: false,
      // --force harus tetap --force saat disalin. Shazydoc juga tidak mengubahnya.
      smartPunctuation: false,
      gfm: { footnotes: { label: 'Catatan kaki', backLabel: 'Kembali ke tulisan, rujukan {reference}' } },
    },
    mdastPlugins: [beforeHtml(pictures)],
    hastPlugins: [onHtml(pictures)],
  });
  return (await processor.render(markdown)).code;
}

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };

const decode = (html: string) =>
  html.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16))).replace(/&(lt|gt|quot|apos|amp);/g, (_, name) => ENTITIES[name]);

/** Keterangan satu <img> dari articleHtml. */
export const imageAlt = (tag: string) => decode(tag.match(/ alt="([^"]*)"/)?.[1] ?? '');

/** Teks polos paragraf biasa pertama dari hasil articleHtml, untuk deskripsi. */
export function excerpt(html: string, max = 155): string {
  const body = html.replace(/<(blockquote|pre|table|ul|ol|section)\b[\s\S]*?<\/\1>/g, '');
  for (const [, inner] of body.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const plain = decode(inner.replace(/<(?:"[^"]*"|[^">])*>/g, '')).replace(/\s+/g, ' ').trim();
    if (!plain) continue;
    if (plain.length <= max) return plain;
    const cut = plain.slice(0, max);
    return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : max - 1).replace(/[\s,;:.]+$/, '')}…`;
  }
  return '';
}
