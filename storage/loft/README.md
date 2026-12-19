# The walk-in intro and the loft (in storage)

The home page from launch until Dec 18, 2026 (with the rooftop in between, see `../rooftop/`): Neo walks in on a black
ripple floor, picks up his hackathon coin, you flick it, and the screen slices open into a sunlit loft with a globe,
a garage and a campfire résumé. It was put away because the 3D models made it too heavy to load (over 4 MB); the home
page is now the street, drawn over one of my own photos (`public/index.html`, about 380 KB).

Nothing here is deployed: only `public/` is published. The files keep the layout they had in `public/`:
`index.html`, `app.js`, `style.css`, the `.glb` models, `preview.jpg`, `resume-page.webp`, and `vendor/` (three.js,
the meshopt decoder and the Earth textures). It still uses files that stayed in `public/`: `favicon*`,
`apple-touch-icon.png`, the résumé PDF and the fonts in `public/vendor/fonts/`.

To bring it back (for example at `/loft.html`):

1. Move these files back into `public/`, renaming `index.html` so it doesn't replace the street.
2. In `public/_headers`, add `'wasm-unsafe-eval'` and `'sha256-CCG8uL4+eqdnWv58X0gtyivUPcLdZu8ZGPw2D0nV94Q='` (the
   import map's hash) to `script-src`, and `blob:` to `img-src` and `connect-src`, with `worker-src 'self' blob:`.
3. Remove the `/loft.html` redirect from `public/_redirects` if you serve it there.

The stored rooftop (`../rooftop/`) also uses `coin.glb`, `lift.glb`, `resume-page.webp` and `vendor/three/` from here.
How it was built is in `PROGRESS.md` (chapters 1–13 and 17).
