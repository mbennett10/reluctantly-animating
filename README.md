# Reluctantly Animating

Katie Bennett’s single-page Astro portfolio. Run `npm ci` and `npm run dev` locally. Use `npm run build` to generate the static site in dist and `npm run preview` to test it. For GitHub Pages under a repository subpath, build with `npm run build -- --base /REPOSITORY/`.

The On Instagram section uses the public profile embed. Instagram controls the posts it displays and visitors can follow the profile link if embedding is blocked. No access token or recurring build is required.

The carousel and selected work use five static WebP images in public/art. Replace these 229 × 260 previews with higher-resolution originals when available. Their names and descriptions are in src/pages/index.astro. Full screenshots are excluded from version control and the deployed site.

Pushing to main publishes https://mbennett10.github.io/reluctantly-animating/ through the GitHub Pages workflow.
