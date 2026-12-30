# Reluctantly Animating

Katie Bennett’s Astro portfolio is published at https://reluctantlyanimating.com/ by GitHub Pages on pushes to main.

Use Node 24 and run `npm ci`, then `npm run dev`. Run `npm run build` and `npm run check` to test the static site. The check script uses locally installed Google Chrome and axe-core. It blocks external traffic, including Analytics and the Instagram frame. Use `npm run check -- --live` after deployment.

## Artwork and sharing

The five 229 × 260 WebP previews in src/art are crops from Katie’s screenshots. Replace them with higher-resolution originals when available. Keep the portrait framing or adjust the aspect ratio in src/style.css. The array in src/artwork.ts drives the carousel, gallery, image sitemap and structured data. The first entry is the featured work. Public Instagram posts are embedded separately.

Run `npm run branding` with Chrome installed after changing the candle illustration, fonts or signature moon. Commit the resulting 1200 × 630 social card and 180 × 180 touch icon in public. The social card, title, canonical URL and structured data are linked in src/Metadata.astro. The existing Search Console sitemap URL is /sitemap.xml.
