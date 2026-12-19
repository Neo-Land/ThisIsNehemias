# The rooftop (in storage)

The golden-hour rooftop was the home page from Oct 23 to Dec 18, 2026. It was put away because it had too much going on
and took too long to load; the home page went back to Neo walking in on the black ripple floor, which is itself in
storage now (`../loft/`).

Nothing here is deployed: only `public/` is published.

The files keep the same layout they had in `public/`. They also use `coin.glb`, `lift.glb`, `resume-page.webp` and
`vendor/three/…` from `../loft/`, and from `public/`: `favicon*`, `apple-touch-icon.png` and the fonts in
`vendor/fonts/` (Fraunces, Instrument Sans, IBM Plex Mono, Poiret One, Josefin Sans).

To bring it back (for example at `/rooftop.html`):

1. Move these files, and the ones it uses from `../loft/`, back into `public/`, renaming `index.html` so it doesn't
   replace the street.
2. Remove the `/rooftop.html` redirect from `public/_redirects` if you serve it there.
3. Put the loft's script-src additions back in `public/_headers` (listed in `../loft/README.md`); the import map is the
   same, so the hash is too.

How it was built is in `PROGRESS.md` (chapters 12–16). The Blender scripts that make `rooftop.glb` and `skyline.glb`
are in `/rooftop/`.
