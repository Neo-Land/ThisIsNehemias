# Build log

How [nehemiaslandaverde.com](https://nehemiaslandaverde.com) was built, in order: what was tried, what stuck, what
was cut and why, and the gotchas worth remembering. Written as the work happened (Sept 29 – Oct 2026), condensed
for reading. The [README](README.md) has the overview.

**Contents:** [Character](#1-the-character-sept-30) · [Intro](#2-the-intro-sept-30) ·
[Loft](#3-the-loft-sept-30) · [Shipping it](#4-shipping-it-sept-30--oct-1) ·
[Sections](#5-loft-sections-and-outfit-characters-oct-2) · [Performance](#6-performance-oct-2--oct-5) ·
[Coin flip](#7-the-coin-flip-oct-5) · [Polish](#8-polish-oct-5--oct-6) · [Restyle](#9-loft-restyle-oct-6) ·
[Résumé](#10-the-résumé-campfire-oct-8) · [Bugs](#11-bugs-found-later) · [Art deco](#13-art-deco-and-a-direct-loft-oct-28) ·
[Rooftop](#12-the-rooftop-oct-22--oct-23) ·
[Back to the walk-in](#17-back-to-the-walk-in-dec-18)

---

## 1. The character (Sept 30)

**Goal:** a 3D version of my avatar, rigged and animated, light enough for a web page.

- **Reference:** a front/side/back turnaround sheet of the avatar in an A-pose. The front view was upscaled to
  848×1264, which turned out to be the best single-image input.
- **Image → 3D:** tried Tripo H2.5 (the face melted), Hunyuan (no free credits to test with) and Tripo H3.1, which looked right.
  Regenerated with *Quad* topology at 50k polygons instead of the first 2-million-face export.
- **Rigging:** Mixamo's auto-rigger rejected the textured mesh ("unable to map your existing skeleton"). The cause
  was the roughness/metallic maps: uploading the bare mesh worked, and the materials were reattached in Blender.
  The rig came back at 1/100 scale and was rescaled.
- **Animation:** Mixamo walk, idle and sitting clips. Two rules learned the hard way:
  - Download clips **With Skin**. Without it they rest in a T-pose while the rig rests in an A-pose, so every arm
    rotation lands about 56° off and the arms cross the body.
  - Walks must play in place: forward drift was removed from the hips in Blender, and the code moves him at the
    clip's real ground speed (0.177 m/s) so the feet don't slide.
- **Blender ↔ Claude Code:** Blender was driven through the official Blender MCP connector (each script approved
  individually), or headless from the command line with a Python script.
- **Export:** one `neo.glb` with mesh, textures, skin and actions. All pose bones stay in quaternion rotation mode,
  or the glTF exporter freezes them.

## 2. The intro (Sept 30)

- **The void:** a black floor where Neo walks a long left-to-right ellipse at a constant ground speed (the angle
  advances by speed ÷ tangent length), always facing his direction of travel.
- **Footstep ripples:** water-like rings spawn at each foot plant. Plant times were measured from the clip in
  Blender (right 0.08 s, left 1.27 s), because this walk barely lifts its feet and height-based detection missed
  steps.
- **Greeting:** typed top-left on load in English, Italian, Spanish and Japanese, with a blinking caret. Each line
  carries a `lang` attribute, a hidden paragraph holds the text for screen readers, and reduced motion shows it
  instantly.
- **First intro concept:** tapping Neo pulled a boarding pass from his pocket that you tore open into white light.
  It worked, but it didn't suit a professional portfolio, and it was replaced by the coin flip (section 7).

## 3. The loft (Sept 30)

The intro opens into a room where the portfolio lives.

- **v1:** a plain white room with a floating globe (globe.gl).
- **v2:** an industrial loft: canvas-drawn hardwood, concrete walls, a steel window, a sun light with real shadows.
- **v3:** a moody brick loft after a reference photo. Running-bond brick and dark glossy hardwood, drawn in code: a
  colour canvas and a bump canvas drawn in lockstep, so each brick gets tilted faces, pits, chipped edges and
  recessed mortar, and the floor gets uneven boards, raised grain and scratches. Three tall steel-grid windows with a
  golden-hour skyline outside; a low amber sun throws window, pier and mullion shadows across the floor and walls.
- **Phones:** a narrower room, and the camera turns toward the windows so they stay in view.
- **Portfolio layer:** a *Work · About · Contact* menu opens a native `<dialog>` panel (focus trap, Esc to close,
  full-screen on phones), all driven by one `SITE` object in `app.js`. *Skip intro →* goes straight to the loft.

## 4. Shipping it (Sept 30 – Oct 1)

- **Restructure:** the site moved into `public/` (only that folder is served); markup, styles and code split apart.
- **No CDNs:** three.js and every other dependency self-hosted and version-pinned, with their licences.
- **Security headers** (`public/_headers`): a Content-Security-Policy of `default-src 'none'` with scripts only from
  this origin plus the import map allowed by its SHA-256 hash; no framing, plugins, form posts or `<base>`; HSTS,
  nosniff, no referrer, a locked-down Permissions-Policy, COOP/CORP same-origin. Verified with a local server that
  enforces the same headers: the full flow ran with zero external requests.
- **Hosting:** Cloudflare Workers static assets, auto-deployed on every push to `main`; the domain moved from
  Namecheap to Cloudflare nameservers. The `workers.dev` and preview URLs are switched off, so the site has one
  address.
- **Live on Oct 1.** Hardening after launch: HTTP → HTTPS redirects, TLS 1.2 minimum (1.0/1.1 refused), DNSSEC with
  the DS record at the registry, 2FA on every account. Cloudflare tried to inject its analytics beacon; the CSP
  blocked it, and it was turned off.
- **Link previews and SEO:** canonical URL, Open Graph image, `robots.txt`, `sitemap.xml`.

## 5. Loft sections and outfit characters (Oct 2)

- **Sections:** the loft became a set of places. Click a hanging comic-book sign (or the thing itself, via
  invisible hotspots) and the camera flies in; Back or Esc returns. The signs are SVG bursts drawn in code: a seeded
  jagged star, a halftone pattern, outlined Bangers lettering (self-hosted font) and a grain filter.
- **Projects corner:** a Tripo sports car with its cabin flattened in Blender, and a mechanic Neo leaning into the
  engine bay.
- **Outfit characters without Mixamo:** the mechanic outfit has Neo's proportions, so it was parented to Neo's own
  skeleton with skin weights copied from his mesh (0 unweighted vertices). All of Neo's clips work on it, plus a
  custom wrench-turning loop keyframed in Blender.
- **Hobbies corner** (later replaced by the résumé): a yellow zoot suit and an original carved mask (an homage, not
  a replica) on a code-built coat tree, and a swashbuckler Neo slouched in a chair:
  - The swashbuckler outfit was rigged the same way as the mechanic, with a 4-second breathing loop posed by script.
  - His rapier was modelled in Blender (leather grip with wire wrap, cup guard, knuckle bow, diamond-section blade)
    and parented to his hand bone, after the fingers were curled into a fist and the wrist turned so the blade runs
    through it.
  - The suit's sleeves were posed by borrowing Neo's skeleton, swinging the arms down and baking the shape.
- **Open sections stand alone:** while one is open, the others' props fade out (each material's opacity is scaled,
  originals kept), so nothing peeks into its view.
- **Art direction:** a PS2-era low-poly look (3–5k triangles, flat shading) was tested on the car and mechanic.
  The smooth, detailed look won; the rule became "keep models smooth, just export them lean".

## 6. Performance (Oct 2 – Oct 5)

- **Decimation:** smooth decimation to a triangle budget per model (Neo 97k → 30k, props and outfits about 14k),
  capped textures. 11.5 MB → 6.0 MB.
- **Compression:** glTF-Transform: WebP textures, resampled animations, meshopt geometry compression. 9.7 MB →
  4.3 MB total (Neo 3.9 → 1.5 MB). Cloudflare doesn't compress `.glb`, so this is the real download. The meshopt
  decoder is self-hosted, so the CSP allows `'wasm-unsafe-eval'` (WebAssembly only, no JS `eval`).
- **One renderer:** globe.gl (1.9 MB, with its own bundled copy of three.js and a second WebGL context) was replaced
  by a globe built directly in the loft scene: an Earth sphere with day map and bump, five pins with tap targets,
  drag to spin, a tap that turns the picked pin to face you, and an additive aura sprite. Keyboard and screen-reader
  users get hidden buttons for the pins. With globe.gl gone, the CSP no longer needs inline styles.
- **Load early:** the loft's models and textures start downloading when you tap Neo, so they arrive while he picks
  up the coin.
- **Render on demand:** full frame rate only while something moves (camera flights, fades, the coin landing, the
  globe); 30 fps for idle loops; nothing at all while the portfolio panel covers the room. The intro scene is
  disposed once the loft is built.
- **Smaller wins:** the signs' bob animation was removed (the grain filter re-rasterised every frame); a hover
  jitter was traced to changing the animation's duration, which re-maps its phase mid-cycle; Earth textures went to
  WebP (1.46 → 0.70 MB).

## 7. The coin flip (Oct 5)

The intro's centrepiece: Neo's hackathon coin.

- **The coin:** a Tripo model, decimated and compressed (0.5 MB), small and flat at the centre of his walk from the
  start.
- **Pickup:** tap → he walks to the spot facing the camera with the coin by his right foot, then plays Mixamo's
  "Lifting" (retargeted by bone name). A palm-up turn was keyframed in Blender on the hand bone only: the right angle
  (95.4°) was measured from the finger curl, after a first attempt that also turned the forearm over-twisted the
  wrist. The coin grows and turns to face the camera as he lifts it, then floats above his open palm.
- **Flick:** drag up and the coin turns with your finger; let go and it flips off the top of the screen with a
  ribbon trail as stars fade in. The streak then widens into a white band that splits the screen open.
- **Landing:** in the loft the same coin falls in with its trail, bounces once and lands in front of seated Neo. Its
  materials switch from the intro's studio lighting to the loft's, so it picks up the warm light, the window shadows
  and the globe's blue glow.

## 8. Polish (Oct 5 – Oct 6)

- **Smooth entry:** the white used to start fading the moment the loft was created, and the black canvas flashed
  through while shaders compiled. Now the white holds until the models are in, `compileAsync` has finished and two
  frames have been drawn, then fades straight into the room.
- **Start prompt:** "Click Neo to begin" was ambiguous (the text, or the walking character?) and Neo is a small
  moving target on phones. Now it's "Click anywhere to begin".
- **Domain hygiene:** the domain sends no email, so it's locked against spoofing (SPF `-all`, DMARC reject, an empty
  DKIM key). A `security.txt` (RFC 9116) uses a tagged email alias; the page's email is assembled at runtime, so
  harvesters scanning the code don't find it; the public résumé has no phone number. A Cloudflare firewall rule
  blocks bots probing for `.env`, `.git` and WordPress paths (about a third of all traffic).
- **Site icon:** an original denim-textured star in Neo's jeans colours, generated from one SVG into the favicon,
  PNG and home-screen icon.
- **Link preview:** a 1200×630 image of the coin intro with name and tagline.
- **Narrow screens:** the globe shrinks in the overview and grows as you fly in; the seated Neo and globe shift left
  to open a gap for the other corner.

## 9. Loft restyle (Oct 6)

- **Exploration:** three restyles inspired by reference photos, all drawn in code so they'd add no download: worn
  plaster, plaster with an arched art ledge, plaster with blue glazed tile.
- **Chosen:** worn lime plaster chipped away to navy brick. The plaster is a 2048 px canvas spanning 2×2 brick tiles
  (so it repeats every 3.4 m): mottled colour, hairline cracks, and ragged patches where the brick shows, sunk in the
  bump map with a shadowed lip. The wear is randomised on every visit. The brick became worn navy (ink-dark,
  sun-faded slate, some with chalky white bloom), and the ceiling and beams became warm wood.
- **Cut:** an arched hallway in the back wall leading to a landscape view. It went through a code-painted mountain
  scene, then a personal photo cut into parallax depth layers, before the solid wall won.

## 10. The résumé campfire (Oct 8)

- **The idea:** the hobbies corner became "Résumé!": a small campfire (crossed logs, a ring of stones, flickering
  additive flames, a warm point light) with the résumé page floating above it.
- **Iterations:** first a cyan hologram (scanlines, a rolling bright band, a glowing edge); then a solid page that
  opened the PDF in a new tab; finally a half-transparent page that you open in-scene. "Open résumé" flies the
  camera square-on to the page, sized to fill the screen, and the page fades to solid and stops bobbing. Only
  "Download" downloads.
- **The file:** renamed to `Nehemias-Landaverde-Resume.pdf` so it's findable in a recruiter's Downloads folder. The
  file itself was renamed, not just the download hint, because iOS Safari ignores the hint. The old `/resume.pdf`
  redirects to it.
- **Updating it:** the floating page is an image of the PDF. Regenerate it whenever the PDF changes:
  `sips -s format png --resampleWidth 1400 public/Nehemias-Landaverde-Resume.pdf --out /tmp/p.png`, then
  `sharp('/tmp/p.png').flatten({ background: '#fff' }).webp({ quality: 86 }).toFile('public/resume-page.webp')`.

## 11. Bugs found later

- **Blank résumé after the full intro (Oct 23).** The page's image was fetched during the coin pickup, before the
  loft existed, so attaching it threw inside the promise and was silently swallowed. Tests had used *Skip intro*,
  which builds the loft first, so it went unnoticed. Now the image is fetched early but attached when the loft is
  built. Found while recording the README preview in a headless browser that went through the real intro.

## 12. The rooftop (Oct 22 – Oct 23)

A second scene, built as a prototype on its own branch and promoted to the home page on Oct 23. The loft moved to
`/loft.html`, and the rooftop's "This website" card links to it.

- **The idea:** a calmer, faster front door. Neo sits on a ledge at golden hour with Manhattan across the river,
  and the portfolio is five playing cards fanned above him (Hobitual, Gamify.Life, this website, the résumé, about
  me), each with a real screenshot. Hovering lifts a card toward you; clicking glides the camera over while the card flies up front and
  its details slide in. The résumé card downloads the PDF.
- **Baked in Blender, finished live:** `rooftop/build_rooftop.py` builds the roof, ledge, façade and props in
  Blender, bakes their golden-hour lighting in Cycles (the ledge at higher resolution and samples) and exports them
  for three.js, where they're shown unlit. Textures are mapped in metres, so bricks are life-size and nothing streaks.
  The skyline is plain geometry whose lit windows are drawn by a shader, so it costs no texture download; the river's
  sun streak and the sky are shaders too.
- **Iterations:** rooftops and a slope below the ledge gave way to open water and a waterfront with piers; the
  camera pulled back; Neo moved from three-quarter profile to facing the camera; the card fan tightened to a 140°
  arc and scales with the screen width; phones get a closer camera and bigger cards. Earlier prototypes
  (a ring of cards, a snowy ridge with a campfire) were shelved; the card backs went from five designs to one.
- **Slim Neo:** `rooftop/slim-neo.sh` rebuilds a rooftop-only Neo from the main model: 30k → 15k triangles, smaller
  AVIF textures, the walk clip dropped (only sitting and idle play here). 1.48 MB → 480 KB.
- **Arrival:** the screen holds on black until the scene, Neo and the shaders are ready, then a crane-down reveal,
  the cards pop in, and the camera drifts gently with the pointer. Reduced motion skips the reveal.
- **Standing up (Oct 26):** opening a card used to crossfade Neo straight from sitting to idle. Now he stands up for
  real, reusing the rise from the loft's coin pickup (Mixamo "Lifting", 84 KB, already on the site): from sitting he
  blends down into its crouch with a hand on the ground (frame 40), rises (to frame 76, before its arms come up to
  hold the coin), then settles into idle. The palm-up hand turn keyed for the coin is filtered out. Closing a card
  plays the same rise backwards, so he sits down the way he got up. The opened card now waits for the first 30 % of
  the camera move, because it used to fly straight across him and hide the whole thing. Reduced motion keeps a plain
  crossfade.
- **A real skyline (Oct 27):** the city across the river had been 240 random boxes. `rooftop/build_skyline.py` now
  builds it separately (seconds, no baking) from real geography: every landmark and ~400 filler towers placed by
  latitude/longitude as seen from the Palisades at Weehawken, built at real size and turned to Manhattan's street grid,
  then the whole city scaled by one factor (0.5) and turned about the viewpoint to fit the frame, so every proportion
  stays true (a smaller city seen from closer looks the same as the real one from farther away). The landmarks are
  modelled to their silhouettes: the Empire State's setbacks, crown and mast; the Chrysler's terraced crown and
  needle; 30 Hudson Yards' sloped top and the Edge's deck; 35 and 50 Hudson Yards and the Spiral; JPMorgan's flared
  270 Park; One Vanderbilt's taper; 432 Park's column. One World Trade is the one cheat: from there it's ~90° right of
  Midtown, so it stands in at the right edge at its true scaled size. The first pass used a viewpoint 1 km too far
  south (the Empire State landed right of Hudson Yards; photos from Weehawken show it on the left). The skyline, shore,
  piers and ground share their own lighter haze, so nearer things stay darker. The old skyline was stripped from
  `rooftop.glb` (320 → 215 KB); `skyline.glb` ships without normals (the shader derives them) or hidden bottom faces,
  188 KB; the reveal waits for both.
- **The boroughs behind (Oct 27):** a second, faded layer in `skyline.glb`: Long Island City's towers (Skyline Tower,
  Court Square) behind Midtown, Queens beyond, Brooklyn's Greenpoint/Williamsburg waterfront to the right, all by
  lat/long. At the city's scale they'd sit past the camera's 3 km draw distance, so each building beyond 2.6 km is
  pulled toward the eye and shrunk by the same factor (same direction and apparent size), its base dropped back to the
  street. Drawn as silhouettes only, at least 62 % sunk into the haze, so they add depth without competing. 208 KB.
- **Filling the left (Oct 27):** on a full-screen laptop the view reaches further north than 65th St, so it was
  empty. The map now runs to ~125th St (Upper West/East Side, Harlem; Central Park's rectangle left open) and adds
  Billionaires' Row: Central Park Tower, 111 West 57th, One57, 220 Central Park South, 53 West 53rd. The ground slab,
  waterfront and piers were widened to the left to carry it. `skyline.glb` 226 KB.
- **Recruiter-first cards, paper boats, brand blue (Oct 27):** the three cards a recruiter wants (LinkedIn, Résumé,
  GitHub; `data-main`) take the top of the arc; Hobitual, Gamify.Life, This website and About me split down the sides.
  All seven are the same size on a 160° arc round Neo, raised so its ends clear the headline (a 220° arc dipped behind
  the ledge; a smaller hand of side cards on the left was tried first). LinkedIn and
  GitHub open the profiles in a new tab; their pictures are drawn in code (LinkedIn's blue with an "in" monogram and
  the handle; a contribution grid and the username). The ferries became giant origami paper boats with red flags,
  lit by the scene (flat-shaded folds, standard material) with a soft shadow on the water, bobbing gently in lanes
  mid-river, clear of the piers; the flags stay fixed. Later: smaller (1.5×), the pole and flag at the stern.
  Card faces were simplified to a picture or emblem, the title and the action: LinkedIn's "in" monogram and
  GitHub's mark (Simple Icons, CC0) in cream on the card navy; This website: the denim star ringed by NEHEMIAS over the
  top and LANDAVERDE beneath (letters set along the circle); About me: a photo with its edges faded into the card
  (cropped, metadata stripped, 33 KB). Cards are 86 % of their old size on a wider, taller arc, each a hair nearer the
  camera the closer it is to the top, so overlapping cards no longer flicker (they used to share one plane).
- **Refactor (Oct 27):** `rooftop.js` (534 lines doing everything) split into `public/home/`, one module per part:
  `main.js` (page logic: camera poses, opening/closing cards, input, the reveal, the frame loop), `stage.js`
  (renderer, scene, camera, shared constants, easing), `look.js` (the cinematic pass), `sky.js` (sky + lights),
  `river.js` (cliff, river, paper boats), `city.js` (baked rooftop, shore, skyline), `neo.js` (loading, standing and
  sitting), `cards.js` (meshes, layout, hover, fly-in), `card-art.js` (faces). Each starts with what it does; the
  "ferries" are now `paperBoat()`s; dead code went (a 'below' node no longer in the model). Behaviour checked to be
  identical: reduced-motion screenshots match the old ones pixel for pixel apart from the randomly placed piers, and
  every interaction (reveal, hover, open/close by Back and Esc, links, résumé download, ?look=off) still works.
  `?perf` now counts the whole frame (it used to show only the last effect pass: "1 call"). The hero's label and surname take the denim star's deeper blues (the surname a
  mid-to-deep gradient): the star is the personal brand mark.
- **Going live:** the "preview" label and `noindex` came off, the page took the loft's search and link-preview tags
  with a new rooftop preview image, and `/rooftop.html` redirects home. Tested under the production security headers:
  the import map is identical to the loft's, so the same CSP hash covers both pages.

## 13. Art deco, and a direct loft (Oct 28)

- **Art deco type:** the name, the card panels and the top bar went art deco to match the Manhattan skyline: Poiret
  One capitals for the name and titles (the surname in gold over a gold rule), Josefin Sans for text and labels,
  square gold buttons and a square double-rule frame on the panel. Self-hosted like the other fonts. The tagline is
  now just "Pick a card, any card."
- **Straight into the loft:** visitors reach the loft from the rooftop, so its walk-and-flick intro is set aside (the
  code is still in `app.js`, unused). The page opens with the flick's white slice across the screen and the loft
  fades in.

## 14. An eighth card: AI Research Radar (Oct 30)

- Added AI Research Radar, my RAG project, as a card on the rooftop and to the loft's project list. The arc lays
  itself out from the number of cards, so it needed no new code.
- The wider arc pushed "About me" off the right edge on phones, so the phone card size went from 12% to 10.3% of the
  view width, which keeps the arc about as wide as it was with seven cards.

## 15. Swipe through the cards on phones (Oct 30)

- Phone cards are small, so swiping up now enlarges them one at a time from the left of the arc to the right, and
  swiping down goes back. The enlarged card stays big so it can be tapped; tapping empty space resets it.
- The canvas sets `touch-action: pinch-zoom`, so the browser doesn't treat swipes as pull-to-refresh but pinch-zoom
  still works.

## 16. Client work, and the first prototype (Dec 18)

- Added a ninth card, "Client work", for freelance sites. Its first entry is AAJ Music, a new site for pianist and
  musical director Alex Alessandroni Jr., built in its own repo (Astro). Until his domain is live, the built site is
  copied into `public/prototypes/aajmusic/` and the card's panel links to it.
- The prototype embeds YouTube, Spotify and Calendly, which the site-wide CSP blocks by design. `_headers` now detaches
  the CSP and Referrer-Policy for `/prototypes/*` (`! Header`) and gives each prototype its own CSP listing only what it
  embeds. The rest of the site keeps the strict policy. Prototypes are also `noindex`.
- YouTube embeds refuse to play when the page sends no referrer, so the prototype path uses
  `strict-origin-when-cross-origin` rather than the site's `no-referrer`.
- Astro inlines small scripts by default, which a no-inline-script CSP would block. The AAJ build sets
  `assetsInlineLimit: 0` and `inlineStylesheets: "never"` so every script and stylesheet is a file.
- Nine cards fit the arc at common desktop and phone sizes; only a narrow, near-square window clips the first card.

## 17. Back to the walk-in (Dec 18)

- The rooftop had too much going on and took too long to load, so the home page is the original intro again: Neo
  walks in on the black ripple floor, picks up the coin, you flick it, and the screen slices open into the loft. The
  intro code set aside in chapter 13 came back unchanged; the loft page moved from `/loft.html` to `/`.
- The rooftop went into `storage/rooftop/` with the same layout it had in `public/`, so nothing of it is deployed. Its
  README lists the shared files it still needs from `public/` and how to bring it back.
- `/loft.html` and `/rooftop.html` redirect home; the sitemap lists only `/`. The import map didn't change, so the CSP
  hash is the same.
- The rooftop's "Client work" card is gone, so AAJ Music is now a project under Work in the portfolio panel, linking
  to its prototype.

## 18. The street (Dec 18)

- The loft and the 3D characters were too heavy (over 4 MB of models), so the home page is now one of my own photos,
  a SoHo street at dusk, with cartoon layers stuck on top, in the spirit of illustrated-room sites where the objects
  are the links. A Blender toon room was tried first as a look test (`room/`), then dropped for the photo.
- The page is an SVG whose viewBox is the photo (1333 × 2000), so every sign and scribble is placed in photo pixels.
  Phones get a taller crop you swipe sideways along.
- The menu: green NYC street signs (Projects Ave, Résumé Pl, GitHub Blvd, LinkedIn Way), clamped to the real lamp
  posts or hung over the shop signs; and SAY HI and ABOUT painted on the road like SPEED BUMP, foreshortened and
  leaning toward the vanishing point. A stop sign and a yield sign were tried for those two and cut.
- Marker scribbles circle the tower (Hobitual's 3rd of 197), our car (client work), the bin (old versions) and the
  lamp, which turns the lights off: the photo dims, and the clickable parts stay lit through soft-edged masks and
  glow. A date-stamp hotspot was cut as pointless.
- Neo is rendered from the 3D model in Blender: cel shading in EEVEE, a thin half-transparent brown silhouette line,
  front, back and side walk cycles packed into WebP sprite sheets (`street/`). His height follows the street's
  perspective (K × distance below the horizon), and he walks to what you open, where you click, with the wheel and
  arrow keys, or as you swipe on a phone. The GitHub sign sits under his layer since it hangs low.
- The car is the loft's model, repainted metallic blue in the shader and angled to the lane. A drive-off animation
  was tried and cut: it now just sits parked over the car in the photo.
- The intro and loft went into `storage/loft/` with their models and three.js; the CSP lost `'wasm-unsafe-eval'`,
  the import-map hash and `blob:`, which only the loft needed. First load is about 380 KB (250 KB on phones).

## 19. A desk of prints (Dec 18)

- The SoHo photo already looked like a print, so two more of my portrait photos, Broadway and Kaaterskill Falls, now
  sit behind it on a dark desk, angled and dimmed, spread out to fill a wide screen.
- Each print is its own SVG in its photo's pixels, with its own horizon and perspective factor for Neo. Clicking a
  print behind makes him walk to the edge of his street, step out into a full-page overlay SVG (screen pixels), walk
  across the gap while his height eases from the old photo's scale to the new one's, and step into the new print,
  which then swaps places with the front one. Opening a card while he's elsewhere walks him back to SoHo first.
  Where he can stand in the two new photos is a guessed box (the slope at the falls, the front edge of Broadway).
- The name moved to the top left with the star (the favicon) as the menu button. The menu is a left sheet in the
  style of illustrated store sites: a row per section, with Projects, Places and Links folding open. Cards open in a
  drawer on the right.
- Type: Special Elite (a typewriter face, Apache 2.0) for the name and titles, Courier Prime (OFL) for body text,
  self-hosted. The marker tags, signs and road words keep Bangers and Josefin Sans.
- Colour went from cream paper, to navy and pale blue, to frosted glass: translucent panels with a backdrop blur and
  a faint navy-silver tint, which reads better over the photos.
- The two new photos load after the page is up (about 460 KB on desktop), so the first load is unchanged.

## 20. A swim at the falls (Dec 18)

- The pool at Kaaterskill is a hand-traced polygon in the photo's pixels, with a jump-off point on the rocks. Walking
  near it (or clicking the water) makes Neo hop in an arc to the spot, splash (a ring and some drops), and sink to
  chest depth. In the water his y is the waterline: a clip path cuts him there, he bobs, and three rings ripple out.
- `render_neo.py` gained a treading pose (`ONLY=swim`): the idle pose with the arm bones aimed by hand, upper arms
  out and down, forearms forward, sculling over six frames. It's front-on (no turn) so both hands fit the frame.
- Below the surface a `<use>` copy of his sprite is blurred, tinted toward the water and masked by a gradient, so his
  legs show faintly and fade out by mid-thigh.
- Leaving for another print or opening a card climbs him out first. Reduced motion skips the jump and splash.

## 21. Up the walls on Broadway (Dec 18)

- Six buildings in the Broadway photo have a click area and one or two perches: where his feet go, how tall he's
  drawn there (smaller down the street), and which side the wall is on. Walls on the left mirror the sprite.
- Entering the print, he leaps onto the nearest big building. Building to building is a pounce in a high arc with a
  leap sprite, his size easing from one perch to the next; clicking the street (or the arrow keys, another print or a
  card) drops him to the ground first.
- `render_neo.py` gained `cling` (facing out, side-on to a wall on his left: that hand up gripping, the free arm out,
  knees bent, leaning away; two frames) and `leap` (side-on, arms reaching, front knee up, back leg trailing). An
  earlier try with a grappling line and a back-to-camera climb was dropped for this.

## 22. A spinning star while it loads (Dec 18)

- The page opens on the star from the menu button, spinning on the dark desk, until the photos you can see (all three
  on desktop, the front one on phones), Neo's sprite and the fonts have arrived; then it fades out. The back prints now
  load at the start instead of after the page is up, so none of them shows blank.
- It gives up after 8 s, and if the script never runs, CSS fades it out after 10 s. Reduced motion pulses instead.

## 23. Phones (Dec 19)

- An audit on a 375 px phone found the phone version was the desktop scene cropped to one tall slice: one print,
  most signs off-screen, Neo half the screen tall, the name unreadable on the sky, Broadway's climb ending off-screen.
- Phones are a desk of prints now: the front one sized to show the whole photo, the other two peeking in tilted from
  the edges. Swipe the front print or tap a peeking one and he walks across, the same crossing as on desktop. Every
  sign, the pool and the buildings are on screen without scrolling, and Neo is about half his old size.
- The name sits on the dark desk above the print, bigger, with a 44 px star button and notch insets. Each print has
  its own short hint.
- Cards are a 60% sheet with 16 px text and bigger tap targets; the print shrinks into the space above, so Neo stays
  in view. The menu is full width with 44-50 px rows.
- The SoHo scene's SVG `<title>` showed as a hover tooltip; it's an `aria-label` now.

## 24. Around the pool (Dec 19)

- Neo's click area is a box around his body (`.neo-hit`), not the whole 347 × 560 sprite frame with its empty corners.
- At Kaaterskill he walks a U of rock around the pool (`GROUND`): the far beach, the ledge, the rocks on the right and
  the near bank. The perspective is steeper (horizon 1186, k 0.89), so he's about a third of his size on the far beach.
  Walks that would cross the water follow `TRAIL` around it, cutting corners where the way is clear.
- Click the water and he walks to the nearest bit of shore and dives in there, then swims to the spot; click land and
  he swims to the shore nearest it and climbs out. The old jump-off rock still tips him in if he walks past it.
- The blurred part of him under the water and the ripples are clipped to the pool's outline, so neither shows on the
  rocks.

## 25. Phones, second pass (Dec 19)

- A second audit at 375 × 812: swiping waited 1.7-2.5 s for Neo to walk out before anything moved, and the prints
  swapped places, so swiping one way bounced between two of them. The signs and road words were 9-27 px tall.
- Swiping: the front print follows your finger and springs back on a short drag. Past ~60 px the next print comes
  round at once (`hop()`), in a fixed carousel order (`RING`: Broadway, SoHo, Kaaterskill), and Neo steps in from the
  side, out of the water or off a wall first. Tapping a peeking print or a menu place does the same. Off while a
  card is open.
- A tap within 24 px of a sign, road word or scribbled spot opens the nearest one (`snap()`).
- On phones Neo starts at x 380 in SoHo, left of the road words instead of over them.

## 26. Walls, stars and a desktop audit (Dec 20)

- Broadway is walls only: every click climbs to the nearest perch (`perchAt`, `climb`, `cling`); no standing on the
  street. The tower at the end and the tall dark building have front-facing walls.
- Four static blue stars per print (`SPOTS`) hint where to click; Neo can still go anywhere. On Broadway they lie on
  their wall: flat on front walls, tilted and foreshortened on side walls (clamped so they stay visible).
- Getting into the pool takes the shortest walk plus swim (`bestShore`, pruned by a straight-line lower bound so it
  stays under a frame); climbing out does the same toward where you clicked.
- Desktop crossings start at once: Neo leaps across the desk (`air()`, 0.7 s) to the sliding print, re-aimed every
  frame. From the water he rises first; his shadow hides mid-leap.
- SoHo's walkable ground covers the sidewalks and bottom corners (`SOHO_GROUND`).
- Fixes from the audit: the side print vanished on hover at phone width (hover tilt is desktop-only now); a closing
  card keeps its words while it slides out and is out of the tab order once closed; the brand hint fades while a card
  is open; Neo's speech bubble stays inside the photo.
- Loading: the star waits for the photos, Neo standing and walking, and the fonts, then warms up the menu, a card and
  the overlay behind itself (`warmUp`) so first clicks don't stutter. Swim, cling and leap load just after.
  The 1200 px photos are used unless the screen is retina or 1450 px+ tall (`photoSrc`), about 920 KB instead of 1.4 MB.
- The tagline under the name is gone.
- The car is silver again, with metal shading (`METAL=1` in `street/render_car.py`, now the default): an even
  cool grey, sky above and street below a dark horizon band, white glints, and darker edges where panels curve away.
- Neo moves for everyone: the system reduced-motion setting is no longer read (with it on, he only blinked from spot
  to spot). A "Reduce motion" switch at the bottom of the menu turns the calm mode on instead (`quiet`, the `.calm`
  class on `<html>`), remembered in `localStorage`.
- Phone audit: a swiped print swung back before sliding away (its drag offset eased out faster than the slide; the
  `flung` class now eases it at the slide's pace). Phone prints keep the front print's width and shrink with
  `scale()` (`--s`, worked out in `scales()`) instead of animating `width`, so a swipe no longer redraws all three
  photos every frame: about half the frame time.
- Desktop audit (Dec 21): crossings resized all three prints and a card narrowed the desk, redrawing every photo
  each frame. Desktop prints now keep the front print's height and shrink with `scale()` (`--s-left`/`--s-right`
  from `scales()`), and a card slides them with `translate` (`--xn`) instead of narrowing `.desk`. Crossings went
  from 14-28 ms to 7 ms a frame, card open/close from 22-50 ms to 7-8 ms. (`will-change` layers were tried: they
  helped cards but made crossings stall.)
- Neo flashed every pose at once when he stopped: swapping one `<image>`'s file and width together drew the old
  8-frame sheet squeezed to one frame's width until the new file was ready. Each pose is now its own image
  (`POSES`), shown or hidden; a pose change also starts on frame 0 at once, so he never points past a sheet's end.
- Broadway: every building is climbable now, 14 of them (six new: the white one with the cornice, the grey one behind
  the billboard, the low fire escapes, the dark low front, the carved one, the white columns; plus 401 Broadway and the
  blue top). He clings right where you click, sized between the building's perches; sky goes to the nearest wall.
- Neo never hangs over a print's white border: the near-wall perches on Broadway moved in so all of him fits, clicks
  at a photo's edge stop where he fits, and `draw()` keeps his frame inside the photo in every scene (not mid-leap over the desk).
- Mobile audit (Dec 21): swipes, walking, swimming, climbing, cards, menu and Reduce motion all pass. Fixed a phone
  on its side (under 500px tall): captions stay on one line and shrink, the prints sit higher so none runs off the
  bottom, and the hint fits on one short line clear of them.
- Desktop audit: a click made while Neo is mid-leap is kept (`late`) and done once he lands, instead of being dropped;
  arrow keys and scrolling on Broadway move him in small steps again (they passed his feet where a wall is picked by his
  middle); the hint wraps before it reaches the front print in narrow windows. Timed against the live site: no slower.
  Still there from before: opening a card has a small hitch (a few frames up to about 40 ms).
- That hitch, fixed: Neo walking and the sign tilting while the print slid over made the browser redraw the whole print
  every frame. Neo now sets off once the slide is done (`setOff`) and the sign tilts at once. Switching to another photo
  also closes the open card. Tried and dropped: prints that stay still while cards slide over them.
- Mobile audit: on an upright tablet the prints are capped at 76vw tall, so all three show and the hint is clear; picking
  the place you're already in from the menu closes an open card; on phones the side prints hidden behind a card can't be
  tapped.
- Desktop audit: picking another photo or a card while Neo is mid-leap is kept (`late`) and done once he lands. Before,
  going back to the photo he'd just left brought it to the front while he landed on the other one.
- **The background follows the seasons.** Soft pieces drift behind the photos, picked by the visitor's date: snow in winter, petals in spring, fireflies in summer, leaves in fall, and candy cane stripes with peppermints from Dec 19 to 26. All drawn in code (`seasons.js`, about 6 KB compressed, no images). It stops behind cards and the menu, and holds still with Reduce motion on. Tried and dropped: scenery round the edges (garland, branches, meadow), which was too much clutter.

---

### Gotchas worth keeping

- If the stored loft comes back, its `<script type="importmap">` needs its SHA-256 in `script-src` in `_headers`, or
  the page won't run.
- Browsers cache `street.js` and `street.css` hard during local testing; reload with the cache bypassed after edits.
- Python's test server refuses connections when a page asks for many files at once on Windows; raise
  `request_queue_size` if pages come up unstyled locally.
- An unclosed `/*` in the stylesheet silently drops every rule after it.
- Quantised glTF stores scale in the node transform: never overwrite a loaded node's position or scale; wrap it in a
  `THREE.Group` and move that.
- glTF bones load in an animation pose, not the bind pose; anchor things to real skinned vertices, not bones.
- Never name site files with `.env`, `.git` or `wp-` in the path: the firewall rule will block them.
- Animations in a hidden browser tab run at about 2 fps, so test flows in a visible window or a headless browser.
- `security.txt` expires 2027-10-01; renew it before then.
