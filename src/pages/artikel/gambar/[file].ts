import type { APIRoute } from 'astro';
import { imageFiles } from '../../../data/articles.ts';

export const getStaticPaths = () => [...imageFiles.keys()].map((file) => ({ params: { file } }));

const TYPES: Record<string, string> = { jpg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', png: 'image/png' };

export const GET: APIRoute = ({ params }) =>
  new Response(new Uint8Array(imageFiles.get(params.file!)!), {
    headers: { 'Content-Type': TYPES[params.file!.split('.').pop()!] },
  });
