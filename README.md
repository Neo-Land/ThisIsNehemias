# Nehemias Landaverde — Portfolio

**Live: [nehemiaslandaverde.com](https://nehemiaslandaverde.com)** · works on desktop and phones

![A SoHo street at dusk, from my own photo, with Neo, my cartoon self, on the cobblestones and our blue car parked on the right](docs/street.jpg)

A portfolio laid out like prints of my own photos on a desk: SoHo in front, Broadway and Kaaterskill Falls tucked
behind it. On the SoHo street, green street signs (Projects Ave, Résumé Pl, GitHub Blvd, LinkedIn Way) and words
painted on the road (SAY HI, ABOUT) open each part of the portfolio, and marker scribbles circle things in the photo:
the tower is my hackathon placing, the blue car is client work, the bin holds old versions of this site, and the
street lamp turns the lights off. Neo, a cel-shaded render of my 3D avatar, walks the street in perspective to
whatever you pick, and when you click another print he walks out of his photo, over its frame, and into the next.

It replaced a 3D site (Neo walking in on a ripple floor, then a sunlit loft, and for a while a skyline rooftop) that
was over 4 MB of models; the street loads in about 380 KB. The 3D versions are kept in [`storage/`](storage/) (not
deployed).

Hand-built HTML, SVG, CSS and JavaScript (no framework, no build step), with the toon renders made in **Blender**.
Hosted on **Cloudflare** as a static site with a strict security policy.

## Highlights

- **My own photo as the stage.** Everything is drawn in the photo's own pixels (an SVG whose viewBox is the photo),
  so the signs, scribbles and Neo stay pinned to the street at any screen size. Phones get a street you swipe along.
- **A walking Neo in perspective.** Front, back and side walk cycles rendered from the 3D model in Blender as cel-shaded
  sprite sheets. His size follows the street's perspective (height scales with distance below the horizon), and he
  walks to whatever you open, to where you click, with the mouse wheel and arrow keys, or as you swipe on a phone.
- **Hand-drawn by code.** The marker scribbles are seeded Catmull-Rom curves through a wobble filter that draw
  themselves on when you hover; the road words are foreshortened and lean toward the vanishing point.
- **Walking out of the frame.** Click a print behind and Neo walks to the edge of his street, steps out into a layer
  over the whole page, crosses the desk growing or shrinking to the next photo's scale, steps in, and that print slides
  to the front. On phones, where you see one print at a time, he walks off one side and in from the other.
- **A swim at the falls.** At Kaaterskill Falls, click the water and Neo walks to the edge of the rocks and jumps in
  with a splash. In the pool he treads water chest-deep, arms out (a pose rendered for it), with ripples round him and
  his legs blurred and fading below the surface; click the land and he climbs back out.
- **Up the walls on Broadway.** Step into the Broadway print and Neo leaps straight onto a building, clinging to it
  facing out with one hand on the wall. Click another building and he pounces across; click the street and he drops
  down. The tower at the end of the street is the King Kong spot.
- **Menu and cards on glass.** The star by my name opens a frosted-glass menu with every section and link; cards open
  in a glass drawer. Names and titles are set in a typewriter face (Special Elite), body text in Courier Prime.
- **Lights off.** The street lamp dims the photo; what you can click stays lit and glows.
- **Light.** About 380 KB on first load (250 KB on phones), with the walk sheets fetched once the page is up.
- **Locked down.** Static hosting only (no server, database or forms), everything self-hosted, a strict
  Content-Security-Policy (no inline scripts or styles, no eval), HSTS, DNSSEC, a domain that refuses to send email
  (SPF `-all`, DMARC reject), a firewall rule against secret-file probes, and a `security.txt`.
- **Accessible.** Mouse, touch and keyboard; every sign and scribble is a real link or button with a name;
  Neo moves for everyone, with a Reduce motion switch in the menu (remembered per device); the résumé is a real PDF.

## How it was built

I took the photo, designed the experience, made the 3D assets (Tripo, Mixamo, Blender), set up the hosting, and
directed, reviewed and tested every change. The web code was written with **Claude Code**, an AI coding assistant,
working from my direction. Every visual decision went through rounds of screenshots on desktop and phone sizes before
it shipped.

The full story, including the 3D versions and why they were put away, is in the build log: **[PROGRESS.md](PROGRESS.md)**.

## Tech

| | |
|---|---|
| **Page** | SVG over a WebP photo, vanilla JavaScript and CSS; no framework, no build step |
| **Toon renders** | Blender 5 (EEVEE cel shading, Freestyle lines), scripted in Python; Pillow packs the sprite sheets |
| **Character** | Tripo (image-to-3D), Mixamo (rigging, base animations), Blender (keyframing, decimation) |
| **Hosting** | Cloudflare Workers static assets, auto-deployed from `main`; custom domain with DNSSEC |
| **Built with** | Claude Code |

## Run it locally

Any static server works:

```bash
python3 -m http.server 8000 --directory public
```

Then open <http://localhost:8000/>.

## Project structure

| Path | What it is |
|---|---|
| `public/` | **The deployed site: only this folder is published** |
| `public/index.html`, `street.js`, `street.css` | The desk of prints, the street's signs and scribbles, Neo's walk between prints, the menu and cards |
| `public/img/` | The three photos (desktop and phone sizes), Neo's sprite sheets and the car |
| `public/vendor/fonts/` | Self-hosted fonts (licences in `LICENSES.txt`) |
| `public/_headers`, `_redirects` | Security headers and redirects, applied by Cloudflare |
| `public/prototypes/` | Client sites built in their own repos and copied in for preview (see below) |
| `street/` | Blender scripts that render Neo's sprites and the car, the sprite packer, and my source photos |
| `room/` | An earlier toon look test (a Blender room) |
| `storage/loft/` | The stored walk-in intro and loft, with its 3D models (not deployed); its README says how to bring it back |
| `storage/rooftop/` | The stored rooftop home page (not deployed) |
| `rooftop/` | Blender scripts for the stored rooftop |
| `wrangler.jsonc` | Cloudflare config: serve `public/` as static assets (no server code) |
| `PROGRESS.md` | The build log: decisions, dead ends and gotchas |
| `docs/` | Screenshots for this README |

## Client prototypes

Client sites I build are previewed here until the client has a domain of their own, and are linked from the Client work card (the blue car).

| Path | Site | Source |
| --- | --- | --- |
| `/prototypes/aajmusic/` | Alex Alessandroni Jr., pianist and musical director | [Neo-Land/AAJMusic](https://github.com/Neo-Land/AAJMusic) |

Don't edit these files here; rebuild them from the source repo:

```bash
cd ../AAJMusic
npm run build:prototype -- ../ThisIsNehemias/public/prototypes/aajmusic
```

In `public/_headers`, `/prototypes/*` is `noindex` and uses a referrer policy that YouTube embeds accept. Each prototype has its own CSP listing just the embeds it needs (YouTube, Spotify, Calendly…), and the rest of the site keeps its strict one.

## Lessons learned

From the 3D versions:


- **Mixamo can't rig a mesh that comes with roughness/metallic textures** ("unable to map your existing skeleton").
  Upload the bare mesh and reattach materials afterwards.
- **Download Mixamo animations *With Skin*.** Without it, clips rest in a T-pose while the rig rests in an A-pose,
  so every arm rotation lands about 56° off.
- **Footstep ripples** fire from the walk clip's measured foot-plant times; the slow walk barely lifts its feet, so
  height-based detection missed steps.
- **Blender 5 actions are layered** (`action.layers → strips → channelbags → fcurves`), and the glTF exporter freezes
  bones whose rotation mode isn't quaternion.
- **Quantised glTF stores scale in the node transform**, so never overwrite a loaded node's position or scale; wrap
  it in a `THREE.Group` and move that.
- **Prefetched textures must not assume the scene exists yet.** The résumé image once finished downloading during
  the intro, before the loft was built, and silently failed to attach. It's now applied when the loft is created.

## Model compression

The stored 3D sites' models (`storage/loft/*.glb`) are compressed with [glTF-Transform](https://gltf-transform.dev) (a dev-time CLI, never
served). They're decoded with the self-hosted meshopt decoder, which is why the loft needs
`'wasm-unsafe-eval'` in its CSP. After re-exporting a model from Blender:

```bash
npx @gltf-transform/cli@4 resample in.glb a.glb      # animated models only
npx @gltf-transform/cli@4 webp a.glb b.glb --quality 86
npx @gltf-transform/cli@4 meshopt b.glb storage/loft/out.glb --level medium
```

## What's next

- **More on the other prints:** cards and hotspots of their own for Broadway and Kaaterskill Falls.
- **A better walk:** smoother turns between Neo's front, side and back cycles.

## License

© Nehemias Landaverde. The code is public so it can be read and reviewed; all rights reserved. Third-party files
in `public/vendor/` and `storage/loft/vendor/` keep their own licences (see `LICENSES.txt`).
