// /artikel/rss.xml. Alamatnya dinamis supaya tidak dibuat saat belum ada artikel.
import type { APIRoute } from 'astro';
import { articles } from '../../data/articles.ts';
import { escapeXml } from '../../lib/xml.ts';

export const getStaticPaths = () => (articles.length ? [{ params: { rss: 'rss' } }] : []);

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => escapeXml(new URL(path, site).href);
  const items = articles.map(
    (a) => `<item>
<title>${escapeXml(a.title)}</title>
<link>${abs(a.url)}</link>
<guid>${abs(a.url)}</guid>
<pubDate>${new Date(`${a.date}T00:00:00+07:00`).toUTCString()}</pubDate>
<description>${escapeXml(a.metaDescription)}</description>
</item>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Artikel Shazia Dev</title>
<link>${abs('/artikel/')}</link>
<description>Tulisan Shazia Dev tentang memeriksa aplikasi sebelum release.</description>
<language>id</language>
<atom:link href="${abs('/artikel/rss.xml')}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel>
</rss>
`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
};
