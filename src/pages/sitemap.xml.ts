import type { APIRoute } from 'astro';
import { imageUrls } from '../artwork';

export const GET: APIRoute = async ({ site }) => {
  const images = await imageUrls(site!);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${site!.href}</loc>
    ${images.map(url => `<image:image><image:loc>${url}</image:loc></image:image>`).join('\n    ')}
  </url>
</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
