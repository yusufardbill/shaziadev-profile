// Shazydoc mengisi ringkasan yang dikosongkan dengan 160 huruf pertama tulisan, tanpa tanda bahwa itu
// otomatis, dan membiarkan judul di isi kalau judulnya bukan "# Judul". Di sini keduanya dikenali,
// supaya pembaca tidak melihat kalimat yang sama dua kali.
// Aturannya mengikuti shazydoc/internal/core/derive.go dan article.go.

/** Huruf dan angkanya saja, karena tanda baca dan spasinya tidak selalu sama. */
const letters = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/** Satu baris Markdown tanpa tandanya. */
const plain = (line: string) =>
  line
    .trim()
    .replace(/^#{1,6}\s+/, '')
    .replace(/^>\s?/, '')
    .replace(/^[-*+]\s+(\[[ xX]\]\s+)?/, '')
    .replace(/^\d+\.\s+/, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, '');

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const CALLOUT = /^>[ \t]*\[!(?:note|tip|important|warning|caution)\]$/i;

/** Ringkasan ini hanya salinan awal tulisannya. */
export function isOpening(description: string, markdown: string): boolean {
  const target = letters(description);
  let text = '';
  let fence = '';
  for (const line of markdown.split('\n')) {
    const mark = line.match(FENCE)?.[1];
    if (fence) {
      if (mark?.startsWith(fence) && line.trim() === mark) fence = '';
      continue;
    }
    if (mark) {
      fence = mark;
      continue;
    }
    if (CALLOUT.test(line.trim())) continue;
    text += letters(plain(line));
    if (text.length >= target.length) break;
  }
  return text.startsWith(target);
}

/** Isi tanpa baris pertamanya, kalau baris itu judulnya. */
export function withoutTitle(markdown: string, title: string): string {
  const [first = '', ...rest] = markdown.trimStart().split('\n');
  const same = letters(title) !== '' && !FENCE.test(first) && letters(plain(first)) === letters(title);
  return same ? rest.join('\n').trimStart() : markdown;
}
