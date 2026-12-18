# The rooftop (in storage)

The golden-hour rooftop was the home page from Oct 23 to Dec 18, 2026. It was put away because it had too much going on
and took too long to load; the home page went back to Neo walking in on the black ripple floor (`public/index.html`).

Nothing here is deployed: only `public/` is published.

The files keep the same layout they had in `public/`. They also use files that are still in `public/`:
`coin.glb`, `lift.glb`, `resume-page.webp`, `favicon*`, `apple-touch-icon.png`, `vendor/three/…` and the fonts in
`vendor/fonts/` (Fraunces, Instrument Sans, IBM Plex Mono, Poiret One, Josefin Sans).

To bring it back (for example at `/rooftop.html`):

1. Move these files back into `public/`, renaming `index.html` if it shouldn't be the home page.
2. Remove the `/rooftop.html` redirect from `public/_redirects` if you serve it there.
3. The import map is identical to the loft's, so the CSP hash in `public/_headers` already covers it.

How it was built is in `PROGRESS.md` (chapters 12–16). The Blender scripts that make `rooftop.glb` and `skyline.glb`
are in `/rooftop/`.
