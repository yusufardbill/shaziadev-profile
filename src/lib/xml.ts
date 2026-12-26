// Teks untuk sitemap, RSS, dan data terstruktur.

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Aman di isi dan atribut XML. Karakter yang dilarang XML dibuang, karena satu saja membuat seluruh berkas ditolak. */
export const escapeXml = (text: string) =>
  text.replace(/[^\t\n\r\u{20}-\u{d7ff}\u{e000}-\u{fffd}\u{10000}-\u{10ffff}]/gu, '').replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** JSON untuk di dalam <script>, tanpa "<" yang bisa menutupnya. */
export const jsonForScript = (data: unknown) =>
  JSON.stringify(data).replace(/[<\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
