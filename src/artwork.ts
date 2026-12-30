import candle from './art/figure-in-candlelight.webp';
import spirit from './art/golden-spirit.webp';
import blue from './art/blue-portrait.webp';
import sunlight from './art/afternoon-sunlight.webp';
import water from './art/underwater-reach.webp';
import { getImage } from 'astro:assets';

export const art = [
  { src: candle, alt: 'A dark-haired figure cups a candle surrounded by rings of orange light.' },
  { src: spirit, alt: 'A masked figure stands beside a towering spirit in a glowing gold cloak.' },
  { src: blue, alt: 'A dark-haired character with fin-like ears looks down, painted in shades of blue.' },
  { src: sunlight, alt: 'A character with pointed ears leans back in warm afternoon sunlight.' },
  { src: water, alt: 'Two figures reach for each other underwater, one descending headfirst.' },
];

// Share the full-size URL between the gallery, structured data and image sitemap.
export const fullSize = (src: ImageMetadata) => ({
  src, width: Math.min(src.width, 1600), format: 'webp' as const, quality: 90,
});
export async function imageUrls(site: URL) {
  return Promise.all(art.map(async ({src}) =>
    new URL((await getImage(fullSize(src))).src, site).href
  ));
}
