import type { APIRoute } from 'astro';
import { imageFiles } from '../../../data/articles.ts';

export const getStaticPaths = () => [...imageFiles.keys()].map((file) => ({ params: { file } }));

export const GET: APIRoute = ({ params }) =>
  new Response(new Uint8Array(imageFiles.get(params.file!)!), {
    headers: { 'Content-Type': params.file!.endsWith('.jpg') ? 'image/jpeg' : 'image/webp' },
  });
