import type { APIRoute } from 'astro';
import { articles } from '../data/articles.ts';
import { landing } from '../data/landing.ts';
import { productUrl, products } from '../data/site.ts';
import { escapeXml } from '../lib/xml.ts';

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => escapeXml(new URL(path, site).href);
  const entry = (path: string, more = '') => `<url><loc>${abs(path)}</loc>${more}</url>`;
  const changed = (date: string) => `<lastmod>${date}</lastmod>`;

  const languages = [['id', landing.id.path], ['en', landing.en.path], ['x-default', landing.id.path]]
    .map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${abs(path)}"/>`)
    .join('');
  const dated = articles.map((a) => ({ url: a.url, date: a.updated?.date ?? a.date }));
  const latest = dated.map((a) => a.date).sort().at(-1);

  const urls = [
    entry(landing.id.path, languages),
    entry(landing.en.path, languages),
    ...products.map((p) => entry(`${productUrl(p)}/`)),
    ...(latest ? [entry('/artikel/', changed(latest))] : []),
    ...dated.map((a) => entry(a.url, changed(a.date))),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
