// The desk: three of my photos as prints. SoHo has hand-drawn signs and marker scribbles that open cards in the drawer;
// Neo walks around inside a print, and walks out of it, over the frame, into another. Each print is drawn in its
// photo's own pixels (the SVG's viewBox is the photo), so everything on it scales with it.
const NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const svg = $('scene'), signsG = $('signs'), featG = $('features'), detail = $('detail'), panel = $('panel'), closeBtn = $('close');   // svg: the SoHo print
// Neo moves for everyone by default (he is the site); the menu's "Reduce motion" switch turns on the calm mode, where
// he steps straight to each spot and nothing slides. It's remembered on the device, and the system setting is not read
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
let quiet = store.get('calm') === '1';
document.documentElement.classList.toggle('calm', quiet);
const phone = matchMedia('(max-width: 700px)');

// ── content ──────────────────────────────────────────────────────────────────────────────
const EMAIL = ['nehe.landav', 'gmail.com'].join('@');   // split so email-harvesting bots scanning this file don't match it
const PROJECTS = [
  { title: 'Hobitual', blurb: '3rd of 197 hackers at GirlHacks 2026 (24 hours, team of three). A mobile-first app that makes hobbies a habit: starter plans, one-tap tiny wins, XP and levels, and Gemini hobby research. I led the 3D character showcase, built a Blender Python pipeline to rig and animate it, and the per-hobby level views. Live on Azure.',
    tags: ['Claude Code', 'three.js', 'Blender', 'Azure', 'Gemini'], links: [['Live', 'https://hobitual.club'], ['Code', 'https://github.com/Alvaro-bit-stack/Hobitual']] },
  { title: 'Gamify.Life', blurb: 'Real-life hobbies as an RPG: 121 skills across 10 hobbies as prerequisite graphs, an XP ledger, quests and achievements, inside a retro desktop-OS interface. Server-authoritative progression with Zod and Postgres advisory locks, row-level security, and 125+ Vitest/Playwright tests.',
    tags: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL'], links: [['Live', 'https://gamify-life-amber.vercel.app'], ['Code', 'https://github.com/Neo-Land/Gamify-Life']] },
  { title: 'AI Research Radar', blurb: 'Ask a question about AI and get a short brief built from 10,000 recent arXiv papers, every claim cited. Hybrid search plus a reranker took top-1 accuracy from 42% to 75% across nine benchmarked setups; a fact-checking pass raised claim faithfulness from 85% to 92%.',
    tags: ['Python', 'RAG', 'Claude API', 'Streamlit'], links: [['Code', 'https://github.com/Neo-Land/ai-research-radar']] },
  { title: 'AAJ Music (client work)', blurb: 'A new site for pianist and musical director Alex Alessandroni Jr.: his story as a timeline, 40 tours, 86 TV appearances and 24 studio credits as searchable lists, and lessons booked in-page.',
    tags: ['Astro', 'TypeScript', 'Tailwind CSS'], links: [['Preview', '/prototypes/aajmusic/']] },
  { title: 'ColorStack @ Montclair State', blurb: 'Chapter website and recognition proposal for a new ColorStack chapter, growing the pipeline of Black and Latinx students in computing on campus.',
    tags: ['Web', 'Leadership'], links: [['Code', 'https://github.com/Neo-Land/colorstack-msu']] },
];
const proj = (p) => `<div class="proj"><h3>${p.title}</h3><p>${p.blurb}</p><ul class="chips">${p.tags.map((t) => `<li>${t}</li>`).join('')}</ul>
  <div class="links">${p.links.map(([t, u]) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t} ↗</a>`).join('')}</div></div>`;
const CARDS = {
  about: `<p class="kicker">About me</p><h2>Hey, I'm Neo</h2>
    <p>I'm a CS undergrad at Montclair State (GPA 3.66). I write Python, Java and C, and build full-stack web apps and interactive 3D with AI coding tools like Claude Code: I design how the pieces fit, direct and review the code, and handle deployment, domains and security myself.</p>
    <p>This summer I joined Podium Education's Global Career Accelerator (Web Development). In October my team placed 3rd of 197 at GirlHacks 2026. I'm the founding tech lead for a ColorStack chapter at Montclair State, and since 2023 I've led shifts as a lifeguard and swim instructor for Union City.</p>
    <p>English and Spanish, intermediate Italian. Looking for software engineering internships and early-career roles.</p>`,
  projects: `<p class="kicker">Projects</p><h2>Things I've built</h2>${PROJECTS.map(proj).join('')}`,
  resume: `<p class="kicker">Résumé</p><h2>The one-pager</h2><p>Experience, projects and skills on one page.</p>
    <div class="links"><a href="Nehemias-Landaverde-Resume.pdf" target="_blank" rel="noopener">Open it ↗</a><a href="Nehemias-Landaverde-Resume.pdf" download>Download ↓</a></div>`,
  contact: `<p class="kicker">Contact</p><h2>Say hi</h2><p>Open to internships and early-career software roles. Email is the fastest way to reach me.</p>
    <div class="links"><a href="mailto:${EMAIL}">${EMAIL}</a><a href="https://www.linkedin.com/in/nehemiaslandaverde/" target="_blank" rel="noopener">LinkedIn ↗</a><a href="https://github.com/Neo-Land" target="_blank" rel="noopener">GitHub ↗</a></div>`,
  hobitual: `<p class="kicker">Up on the tower · 3rd of 197</p><h2>The hackathon coin</h2>${proj(PROJECTS[0])}`,
  client: `<p class="kicker">Client work</p><h2>Sites for real people</h2><p>I build websites for musicians and small businesses. The first one is live in preview:</p>${proj(PROJECTS[3])}`,
  bin: `<p class="kicker">The trash can</p><h2>Old versions</h2><p>This site has been a 3D walk-in loft, a golden-hour rooftop over Manhattan, and now this. The others were beautiful and took forever to load, so they're out with the trash (well, in storage).</p>
    <div class="links"><a href="https://github.com/Neo-Land/ThisIsNehemias/blob/main/PROGRESS.md" target="_blank" rel="noopener">The build log ↗</a></div>`,
};

// ── a little hand-drawn geometry ─────────────────────────────────────────────────────────
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent?.appendChild(n); return n; };
// a closed shape through points, each corner nudged so the line wobbles like a marker
function scribble(pts, r, seed, overshoot = true) {
  const rand = rng(seed), j = () => (rand() - 0.5) * 2 * r;
  const P = pts.map(([x, y]) => [x + j(), y + j()]);
  if (overshoot) P.push([P[0][0] + j(), P[0][1] + j()], [P[1][0] + j() * 1.5, P[1][1] + j() * 1.5]);   // the pen runs past where it started
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 1; i < P.length; i++) {                // Catmull-Rom through the points, as cubic curves
    const p0 = P[i - 2] || P[i - 1], p1 = P[i - 1], p2 = P[i], p3 = P[i + 1] || p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
const ring = (cx, cy, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 2 * Math.PI - 2), cy + ry * Math.sin(i / n * 2 * Math.PI - 2)]);
function spark(x, y, s, parent) { el('path', { class: 'spark', d: `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z` }, parent); }

// ── signs: green NYC street signs, scattered: two on the corner lamp post, the rest hung over the shop signs ─────
// [card or link, name, suffix, centre x, top y, tilt°, mount: ['pole', x] clamps it to a lamp post, ['hang', x, y] to a wall]
const SIGNS = [
  ['projects', 'PROJECTS', 'AVE', 168, 928, -3, ['hang', 182, 880]],
  ['resume', 'RÉSUMÉ', 'PL', 1112, 1036, -2, ['hang', 1170, 995]],
  ['https://github.com/Neo-Land', 'GITHUB', 'BLVD', 378, 1120, 0, ['pole', 378]],
  ['https://www.linkedin.com/in/nehemiaslandaverde/', 'LINKEDIN', 'WAY', 1150, 880, -2, ['pole', 1150]],
];
const SH = 58, PAD = 18;                               // sign height and side padding, in photo px
function buildSigns() {
  SIGNS.forEach(([to, name, suffix, cx, y, tilt, mount]) => {
    const ext = to.startsWith('http');
    const a = el('a', { class: 'sign', href: ext ? to : `#${to}`, ...(ext ? { target: '_blank', rel: 'noopener' } : {}),
      'aria-label': `${{ LINKEDIN: 'LinkedIn', GITHUB: 'GitHub', 'SAY HI': 'Say hi' }[name] || name[0] + name.slice(1).toLowerCase()}${ext ? ' (opens in a new tab)' : ''}` }, signsG);
    const g = el('g', { transform: `rotate(${tilt} ${cx} ${y})` }, a);
    const mountG = el('g', { class: 'mount' }, g), board = el('rect', { class: 'board', y, height: SH, rx: 7 }, g);
    const rim = el('rect', { class: 'rim', y: y + 5, height: SH - 10, rx: 4 }, g);
    const t = el('text', { x: cx, y: y + SH / 2 + 2 }, g);
    el('tspan', { class: 'name' }, t).textContent = name;
    el('tspan', { class: 'suffix', dx: 6, dy: -7 }, t).textContent = suffix;   // small and raised, like "Ave" on a real sign
    const w = t.getComputedTextLength() + PAD * 2;
    for (const [r, inset] of [[board, 0], [rim, 5]]) { r.setAttribute('x', cx - w / 2 + inset); r.setAttribute('width', w - inset * 2); }
    if (mount[0] === 'pole') el('rect', { x: mount[1] - 9, y: y - 8, width: 18, height: SH + 16, rx: 3 }, mountG);   // the clamp
    else el('path', { d: `M${mount[1]} ${mount[2]} L${cx - w * 0.3} ${y + 2} M${mount[1]} ${mount[2]} L${cx + w * 0.3} ${y + 2}` }, mountG);
    if (name === 'GITHUB') svg.insertBefore(a, document.getElementById('shadow'));   // low on the post: Neo walks in front of it
    if (!ext) a.addEventListener('click', (e) => { e.preventDefault(); open(to, a); });
  });
}
// words painted on the street like SPEED BUMP: under Neo, foreshortened, letters leaning toward the vanishing point
// [card, word, x, y (baseline centre on the road), size]
const ROAD = [
  ['about', 'ABOUT', 810, 1655, 120],
  ['contact', 'SAY HI', 740, 1500, 80],
];
function buildRoad() {
  const shadow = document.getElementById('shadow');
  ROAD.forEach(([to, word, x, y, size]) => {
    const lean = Math.atan((x - 560) / (y - HORIZON)) * 180 / Math.PI;
    const a = el('a', { class: 'road', href: `#${to}`, 'aria-label': to === 'about' ? 'About' : 'Say hi' });
    svg.insertBefore(a, shadow);
    const t = el('text', { transform: `translate(${x} ${y}) skewX(${lean}) scale(1 0.42)`, 'font-size': size }, a);
    t.textContent = word;
    a.addEventListener('click', (e) => { e.preventDefault(); open(to, a); });
  });
}
document.fonts.load('600 34px "Josefin Sans"').finally(() => { buildSigns(); buildRoad(); });   // the boards are sized to their text, so load the font first

const defs = svg.querySelector('defs');
el('feGaussianBlur', { stdDeviation: 14 }, el('filter', { id: 'soft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs));
// ── features: a scribble around something in the photo ───────────────────────────────────
// [card or action, label, label at, scribble points, sparkle at, optional toon sticker drawn over the photo]
const FEATS = [
  ['hobitual', '3RD OF 197!', [520, 230], [[606, 300], [668, 268], [742, 300], [752, 600], [748, 870], [604, 872], [600, 580]], [760, 300]],
  ['client', 'CLIENT WORK', [790, 1440], ring(913, 1312, 150, 102), [1062, 1240], { img: 'img/car.webp', x: 788, y: 1228, w: 250, h: 164 }],
  ['night', 'LIGHTS!', [1010, 640], ring(1110, 718, 52, 52, 10), [1162, 672]],
  ['bin', 'OLD VERSIONS', [1050, 1270], [[1188, 1292], [1298, 1290], [1300, 1430], [1190, 1432]], [1300, 1290]],
];
FEATS.forEach(([to, label, [lx, ly], pts, [sx, sy], sticker], i) => {
  const g = el('g', { class: 'feat', tabindex: 0, role: 'button', 'aria-label': label.toLowerCase() }, featG);
  if (sticker) el('image', { class: 'sticker', href: sticker.img, x: sticker.x, y: sticker.y, width: sticker.w, height: sticker.h }, g);   // our car, over the one in the photo
  if (!sticker) {                                       // lights off: this part of the photo stays lit, through a soft-edged mask
    const m = el('mask', { id: `lit${i}`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1333, height: 2000 }, defs);
    el('path', { d: `M${pts.map((p) => p.join(' ')).join(' L')} Z`, fill: '#fff', filter: 'url(#soft)' }, m);
    el('image', { class: 'lit', width: 1333, height: 2000, mask: `url(#lit${i})` }, g);
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  el('rect', { class: 'hit', x: Math.min(...xs) - 10, y: Math.min(...ys) - 10, width: Math.max(...xs) - Math.min(...xs) + 20, height: Math.max(...ys) - Math.min(...ys) + 20 }, g);
  const loop = el('path', { class: 'loop', d: scribble(pts, 7, i + 5) }, g);
  loop.style.setProperty('--len', Math.ceil(loop.getTotalLength() * 1.1 + 40));
  spark(sx, sy, 16, g);
  el('text', { class: 'tag', x: lx, y: ly }, g).textContent = label;
  const go = () => to === 'night' ? night() : open(to, g);
  g.addEventListener('click', go);
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

// the coin pops up on top of the tower when you open Hobitual
const coin = el('g', { class: 'coin', 'aria-hidden': 'true' });
el('circle', { cx: 676, cy: 210, r: 46 }, coin); el('text', { x: 676, y: 212 }, coin).textContent = '3RD';
function night() { svg.classList.toggle('night'); }


// ── the prints: each photo is its own scene, in its own pixels ───────────────────────────
// horizon and k: Neo's height (photo px) = k × (feet y − horizon); box: where he can stand [x min, x max, y far, y near]
const SCENES = {
  soho: { w: 1333, horizon: 1250, k: 1.25, start: [530, 1930], src: 'img/soho.webp', small: 'img/soho-800.webp', name: 'SoHo, NYC' },
  broadway: { w: 1333, horizon: 1480, k: 1.5, start: [680, 1990], box: [170, 1170, 1930, 1995], src: 'img/broadway.webp', small: 'img/broadway-800.webp', name: 'Broadway, NYC' },
  kaaterskill: { w: 1125, horizon: 1186, k: 0.89, start: [780, 1965], src: 'img/kaaterskill.webp', small: 'img/kaaterskill-800.webp', name: 'Kaaterskill Falls, NY' },
};
const prints = {}; document.querySelectorAll('.print').forEach((p) => { prints[p.dataset.scene] = p; });
const sceneSvg = (id) => prints[id].querySelector('svg.scene');
let focused = 'soho';

// ── Neo walks ────────────────────────────────────────────────────────────────────────────
// The sprites (render_neo.py) are 347 × 560 frames covering 1.9 m, feet on the bottom edge. Each street is a flat plane
// seen at eye height, so his size is proportional to how far his feet are below that photo's horizon.
const FW = 347, FH = 560, HORIZON = SCENES.soho.horizon;
const SHEETS = { idle: 'img/neo-idle.webp', front: 'img/neo-front.webp', back: 'img/neo-back.webp', side: 'img/neo-side.webp', swim: 'img/neo-swim.webp',
  cling: 'img/neo-cling.webp', leap: 'img/neo-leap.webp' };
const FRAMES = { idle: 1, swim: 6, cling: 2, leap: 1 };                  // frames per sheet; the walk sheets have 8
const neoG = $('neo'), view = $('neoView'), shadow = $('shadow'), bubble = $('bubble'), overlay = $('overlay');
// Kaaterskill: the ground he can walk on, a U of rock around the pool — the far beach, the ledge, the rocks on the right,
// the near bank — and a path along it, so he walks around the water instead of across it
const GROUND = [[0, 1300], [200, 1270], [330, 1300], [520, 1350], [700, 1375], [780, 1410], [880, 1480], [960, 1560], [1000, 1650],
  [1000, 1760], [1110, 1830], [1110, 1995], [0, 1995], [0, 1865], [120, 1852], [300, 1834], [540, 1827], [668, 1812], [714, 1762],
  [700, 1690], [660, 1625], [607, 1565], [546, 1515], [420, 1488], [260, 1473], [0, 1483]];
const TRAIL = [[150, 1400], [450, 1430], [690, 1430], [770, 1530], [800, 1680], [800, 1800], [640, 1910], [300, 1915]];
function inside(poly, x, y) {                          // point in polygon
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
function onGround(x, y, poly = GROUND, mid = [640, 1700]) {   // the spot itself, or the nearest one on the ground
  if (inside(poly, x, y)) return [x, y];
  let best = null, bd = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j], [bx, by] = poly[i], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py);
    if (d < bd) { bd = d; best = [px, py]; }
  }
  for (let i = 0; i < 12 && !inside(poly, ...best); i++) best = [best[0] + (mid[0] - best[0]) * 0.01, best[1] + (mid[1] - best[1]) * 0.01];
  return best;
}
function clear(a, b) {                                // a straight walk that stays on the ground, off the water's edge away from its ends
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = 12;
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, end = Math.min(t, 1 - t) * len > 40;
    if (!inside(GROUND, x, y) || (end && [[m, 0], [-m, 0], [0, m], [0, -m]].some(([dx, dy]) => !inside(GROUND, x + dx, y + dy)))) return false;
  }
  return true;
}
function route(a, b) {                                 // straight there if he can, else along the trail, cutting corners where it's clear
  if (clear(a, b)) return [b];
  const near = (p) => TRAIL.reduce((bi, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(TRAIL[bi][0] - p[0], TRAIL[bi][1] - p[1]) ? i : bi), 0);
  const i = near(a), j = near(b), step = j >= i ? 1 : -1, pts = [];
  for (let k = i; k !== j + step; k += step) pts.push(TRAIL[k]);
  pts.push(b);
  const out = []; let at = a;
  for (let k = 0; k < pts.length;) {                   // the farthest point still in a straight line from where he is
    let f = k; while (f + 1 < pts.length && clear(at, pts[f + 1])) f++;
    out.push(pts[f]); at = pts[f]; k = f + 1;
  }
  return out;
}
// SoHo's open ground, where his feet can go: the cobbles and both sidewalks, down to the bottom corners; up the street
// as far as the parked cars, short of the bins on the left and the red bin and the car on the right
const SOHO_GROUND = [[40, 1995], [1293, 1995], [1293, 1600], [1180, 1450], [1000, 1415], [880, 1400], [480, 1400], [380, 1450],
  [180, 1490], [40, 1580]];
function clampTo(id, x, y) {
  const sc = SCENES[id];
  if (id === 'kaaterskill') return neo.water ? inPool(x, y) : onGround(x, y);
  if (sc.box) { const [x0, x1, y0, y1] = sc.box; return [Math.min(x1, Math.max(x0, x)), Math.min(y1, Math.max(y0, y))]; }
  return onGround(x, y, SOHO_GROUND, [660, 1800]);     // SoHo: the street and both sidewalks
}
if (phone.matches) SCENES.soho.start = [380, 1930];    // phones: he starts left of the words on the road, not over them
const neo = { scene: 'soho', x: SCENES.soho.start[0], y: 1930, tx: SCENES.soho.start[0], ty: 1930, dir: 'idle', flip: false, frame: 0, walked: 0, air: null, arrive: null,
  water: false, sub: 0, anim: null, swimTo: null, wall: null, hFix: 0, route: [] };
// in the pool y is the waterline and sub how much of him is under it; wall is the perch he clings to on Broadway, hFix his height there
const SUB = 0.58;                                      // in the pool, the water comes up to his chest
const heightAt = () => neo.air ? neo.air.h : neo.hFix ? neo.hFix : SCENES[neo.scene].k * (neo.y - SCENES[neo.scene].horizon);
const falls = sceneSvg('kaaterskill');
const clipRect = el('rect', { x: -5000, width: 12000 }, el('clipPath', { id: 'waterline', clipPathUnits: 'userSpaceOnUse' }, el('defs', {}, falls)));
const fdefs = clipRect.parentNode.parentNode;
const murk = el('filter', { id: 'murk', x: '-20%', y: '-20%', width: '140%', height: '140%' }, fdefs);
el('feGaussianBlur', { stdDeviation: 4 }, murk);
el('feColorMatrix', { values: '.5 .1 .1 0 .06  .1 .6 .15 0 .1  .1 .15 .6 0 .14  0 0 0 1 0' }, murk);   // toward the pool's green-grey
const fade = el('linearGradient', { id: 'deep', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0 }, fdefs);
el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .9 }, fade); el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, fade);
const deepRect = el('rect', { x: -5000, width: 12000, fill: 'url(#deep)' }, el('mask', { id: 'below', maskUnits: 'userSpaceOnUse', x: -5000, y: -5000, width: 12000, height: 12000 }, fdefs));
const neoHit = el('rect', { class: 'neo-hit' }, neoG);   // clicks land on his body, not the empty corners of the frame
// the bit of him under the water, and the rings around him, only show over the water, not on the rocks round it
const poolShape = el('polygon', {}, el('clipPath', { id: 'inPool', clipPathUnits: 'userSpaceOnUse' }, fdefs));
const underG = el('g', { 'clip-path': 'url(#inPool)', 'aria-hidden': 'true' });
const under = el('use', { href: '#neoView', filter: 'url(#murk)', mask: 'url(#below)', class: 'under' }, underG);
const ripplesG = el('g', { 'clip-path': 'url(#inPool)', 'aria-hidden': 'true' }, falls), ripples = el('g', { class: 'ripples' }, ripplesG);
for (let i = 0; i < 3; i++) el('ellipse', { rx: 150, ry: 40 }, ripples);
function draw() {
  const h = heightAt(), w = h * FW / FH, W = SCENES[neo.scene].w;
  const x = neo.air ? neo.x : Math.min(W - w / 2, Math.max(w / 2, neo.x));   // all of him inside the photo, never over its white border
  const bob = neo.water && !neo.anim ? Math.sin(performance.now() / 420) * h * 0.012 : 0;
  view.setAttribute('x', x - w / 2); view.setAttribute('y', neo.y + neo.sub * h - h + bob);
  if (neo.sub > 0) { clipRect.setAttribute('y', neo.y - 4000); clipRect.setAttribute('height', 4000 + bob * 0.3); neoG.setAttribute('clip-path', 'url(#waterline)'); }
  else neoG.removeAttribute('clip-path');
  under.style.display = neo.sub > 0 ? '' : 'none';
  if (neo.sub > 0) {                                   // what's under the water: blurred, tinted, gone by mid-thigh
    fade.setAttribute('y1', neo.y + bob * 0.3); fade.setAttribute('y2', neo.y + h * 0.4);
    deepRect.setAttribute('y', neo.y + bob * 0.3); deepRect.setAttribute('height', h * 0.45);
    under.setAttribute('transform', neo.flip ? `matrix(-1 0 0 1 ${2 * x} 0)` : '');
  }
  shadow.style.opacity = neo.sub > 0 || neo.wall || neo.air || neo.anim?.kind === 'hop' ? 0 : '';   // no shadow in the air
  ripples.setAttribute('transform', `translate(${x} ${neo.y}) scale(${h / 500})`);
  ripples.classList.toggle('on', neo.sub > 0.3); view.setAttribute('width', w); view.setAttribute('height', h);
  view.setAttribute('viewBox', `${neo.frame * FW} 0 ${FW} ${FH}`);
  neoHit.setAttribute('x', x - h * 0.13); neoHit.setAttribute('width', h * 0.26);
  neoHit.setAttribute('y', neo.y + neo.sub * h - h * 0.9 + bob); neoHit.setAttribute('height', h * 0.88);
  neoG.setAttribute('transform', neo.flip ? `matrix(-1 0 0 1 ${2 * x} 0)` : '');
  shadow.setAttribute('cx', x); shadow.setAttribute('cy', neo.y - h * 0.008); shadow.setAttribute('rx', h * 0.17); shadow.setAttribute('ry', h * 0.03);
  const bw = neo.air ? Infinity : W, bx = Math.min(bw - 930, Math.max(-520, x - 600));   // kept inside the photo near its edges
  bubble.setAttribute('transform', `translate(${bx} ${neo.y - h * 0.92 - 1150})`);
}
// every pose is its own image, already loaded, and only one is shown: swapping one image's file and width at once
// drew the old sheet squeezed to the new width for a frame, every pose in a row
const POSES = Object.fromEntries(Object.entries(SHEETS).map(([k, u]) => [k, k === 'idle' ? $('neoSheet')
  : el('image', { href: u, width: FW * (FRAMES[k] || 8), height: FH, display: 'none' }, view)]));
function face(dir, flip = false) {
  if (dir !== neo.dir) {                                // frame 0 of the new pose straight away, in case a paint comes before draw()
    POSES[neo.dir].setAttribute('display', 'none'); POSES[dir].removeAttribute('display'); neo.dir = dir; neo.frame = 0;
    view.setAttribute('viewBox', `0 0 ${FW} ${FH}`);
  }
  neo.flip = flip;
}
function step(dx, dy, dist, h, dt) {                   // one frame of walking toward (dx, dy); returns how far he went
  const d = Math.min(dist, h * (neo.water ? 0.3 : 0.62) * dt);   // about 1.1 m/s walking, half that swimming
  if (neo.water) { tread(); return d; }
  if (Math.abs(dx) > Math.abs(dy) * 1.4) face('side', dx < 0); else face(dy < 0 ? 'back' : 'front');
  neo.walked += d;
  const stride = h * 0.11;                             // a frame per ~0.2 m: 8 frames is one full two-step cycle
  if (neo.walked > stride) { neo.walked %= stride; neo.frame = (neo.frame + 1) % 8; }
  return d;
}
// he walks to a spot in the scene he's in; `then` runs when he gets there
function walkTo(x, y, then) {
  // up a building there's no street: he leaps to the nearest wall (x, y are his feet, and a wall is picked by his middle)
  if (neo.wall && !neo.anim) return climb(perchAt(x, y - neo.hFix / 2), then);
  [neo.tx, neo.ty] = clampTo(neo.scene, x, y); neo.arrive = then || null; neo.route = [];
  if (neo.scene === 'kaaterskill' && !neo.water && !neo.anim && !quiet) { neo.route = route([neo.x, neo.y], [neo.tx, neo.ty]); [neo.tx, neo.ty] = neo.route.shift(); }
  if (quiet) { neo.x = neo.tx; neo.y = neo.ty; draw(); const f = neo.arrive; neo.arrive = null; f?.(); }
}
const tread = () => { face('swim'); neo.frame = Math.floor(performance.now() / 170) % FRAMES.swim; };   // sculling, in time
let last = performance.now();
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  if (late && !neo.anim && !neo.air && !crossing) {
    const l = late; late = null;
    if (l.to) cross(l.to, l.then); else if (l[0] === focused && l[0] === neo.scene) goTo(...l);
  }
  if (neo.anim) animate(dt);
  else if (neo.air) air(dt);
  else {
    const dx = neo.tx - neo.x, dy = neo.ty - neo.y, dist = Math.hypot(dx, dy);
    if (dist > 3) {
      const d = step(dx, dy, dist, heightAt(), dt); neo.x += dx / dist * d; neo.y += dy / dist * d; draw();
      if (nearEdge()) jumpIn();
    }
    else {
      if (neo.water) { tread(); draw(); }
      else if (neo.wall) { face('cling', neo.wall[3]); neo.frame = Math.floor(performance.now() / 900) % 2; draw(); }   // hands taking turns
      else if (neo.route?.length) { [neo.tx, neo.ty] = neo.route.shift(); }   // on to the next bend in the path
      else if (neo.dir !== 'idle') { face('idle'); draw(); }
      if (neo.arrive && !(neo.route?.length) && Math.hypot(neo.tx - neo.x, neo.ty - neo.y) <= 3) { const f = neo.arrive; neo.arrive = null; f(); }
    }
  }
  requestAnimationFrame(tick);
}
draw(); requestAnimationFrame(tick);

// ── crossing: he walks out of one print, over its frame, into the next, and that one comes to the front ──
const parts = [shadow, underG, neoG, bubble];
function putIn(id) {                                   // Neo's three layers into a scene (SoHo: under the signs)
  const s = sceneSvg(id), before = id === 'soho' ? signsG : null;
  parts.forEach((n) => s.insertBefore(n, before));
  if (id === 'kaaterskill') s.insertBefore(ripplesG, neoG);   // the rings sit over what's under the water, under Neo
}
const toScreen = (id, x, y) => new DOMPoint(x, y).matrixTransform(sceneSvg(id).getScreenCTM());
const scaleOf = (id) => sceneSvg(id).getScreenCTM().a;
let crossing = false, late = null;                     // late: a click (or a change of photo, { to, then }) made while he was mid-leap, done once he lands
function cross(to, then) {
  late = null; clearTimeout(setOff);
  if (crossing) { late = { to, then }; return; }
  if (to === neo.scene) { if (to !== focused) focus(to); then?.(); return; }
  if (neo.anim) { const prev = neo.anim.then; neo.anim.then = () => { prev?.(); cross(to, then); }; return; }   // mid-move: once it's done
  if (neo.water && !quiet) return play('rise', { dur: 0.25 }, () => { Object.assign(neo, { water: false, sub: 0, swimTo: null }); cross(to, then); });   // up out of the pool first
  crossing = true; bubble.classList.remove('on'); closeMenu();
  if (neo.water) Object.assign(neo, { water: false, sub: 0, swimTo: null });
  const from = neo.scene, fromC = prints[from].getBoundingClientRect(), toC = prints[to].getBoundingClientRect();
  const leftward = phone.matches ? prints[to].dataset.slot === 'left' : toC.left + toC.width / 2 < fromC.left + fromC.width / 2;
  const sc = SCENES[to], perch = to === 'broadway' && sidePerch(leftward);   // Broadway: he lands straight on the near wall
  const entry = perch ? perch.slice(0, 2) : clampTo(to, leftward ? 99999 : -99999, sc.start[1]);   // in on the side facing where he came from
  if (quiet) {                                         // no motion: step out, swap, step in
    const done = () => { neo.wall = null; neo.hFix = 0; neo.scene = to; [neo.x, neo.y] = entry; putIn(to); focus(to);
      if (perch) { cling(perch); draw(); crossing = false; centre(true); return then?.(); }
      draw(); centre(); walkTo(...sc.start, () => { crossing = false; centre(true); then?.(); }); };
    if (quiet) return done();
    return walkTo(leftward ? -99999 : 99999, neo.y, done);
  }
  // the prints swap at once, and he leaps from where he is over the desk onto the one sliding to the front: onto its
  // start star (on Broadway, the near wall), following it as it moves
  const a = toScreen(from, neo.x, neo.y), h0 = heightAt() * scaleOf(from);
  Object.assign(neo, { wall: null, hFix: 0, route: [], arrive: null });
  overlay.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  neo.air = { a: [a.x, a.y], h0, h: h0, t: 0, to, land: perch ? perch.slice(0, 2) : sc.start, perch, then };
  neo.x = a.x; neo.y = a.y; parts.forEach((n) => overlay.appendChild(n)); focus(to); draw();
}
function air(dt) {                                     // the leap, in screen pixels, growing or shrinking as he goes
  const A = neo.air, sc = SCENES[A.to]; A.t = Math.min(1, A.t + dt / 0.7);
  const e = A.t, b = toScreen(A.to, ...A.land), h1 = (A.perch ? A.perch[2] : sc.k * (A.land[1] - sc.horizon)) * scaleOf(A.to);
  const lift = Math.sin(Math.PI * e) * Math.min(160, Math.hypot(b.x - A.a[0], b.y - A.a[1]) * 0.25);
  neo.x = A.a[0] + (b.x - A.a[0]) * e; neo.y = A.a[1] + (b.y - A.a[1]) * e - lift;
  A.h = A.h0 + (h1 - A.h0) * e;
  if (A.perch) face('leap', b.x < A.a[0]); else { face('side', b.x < A.a[0]); neo.frame = e < 0.5 ? 2 : 6; }
  draw();
  if (A.t < 1) return;
  neo.air = null; neo.scene = A.to; [neo.x, neo.y] = A.land; [neo.tx, neo.ty] = A.land; putIn(A.to);
  if (A.perch) cling(A.perch); else face('idle');
  draw(); crossing = false; A.then?.();
}
const RING = ['broadway', 'soho', 'kaaterskill'];       // left to right, as the prints start out
function focus(id) {                                   // the print he's in comes to the middle; the one there takes its place
  if (id === focused) return;
  if (current && id !== 'soho') shut();                // the cards belong to SoHo's signs: leaving it closes them
  const a = prints[id], b = prints[focused], slot = a.dataset.slot;
  if (phone.matches) {                                 // phones: a carousel, always in the same order round
    const i = RING.indexOf(id);
    prints[RING[(i + 1) % 3]].dataset.slot = 'right'; prints[RING[(i + 2) % 3]].dataset.slot = 'left'; a.dataset.slot = 'center';
  } else { a.dataset.slot = 'center'; b.dataset.slot = slot; }
  a.classList.add('focus'); b.classList.remove('focus');
  b.removeAttribute('id'); a.id = 'print';
  focused = id; loadPhoto(id); hint(); menuMarks();
}
Object.entries(prints).forEach(([id, p]) => p.addEventListener('click', () => { if (id !== focused) (phone.matches ? hop : cross)(id); }));

// ── the pool at Kaaterskill Falls: walk to the edge of the rocks and he jumps in ────────────
// The pool's outline in the photo, the rock he jumps from, and where he lands if you didn't pick a spot.
const POOL = [[0, 1490], [260, 1480], [420, 1505], [540, 1530], [600, 1580], [650, 1640], [690, 1700], [700, 1760], [650, 1800],
  [540, 1815], [300, 1810], [120, 1830], [0, 1840]];
const EDGE = [500, 1858], SPLASH_AT = [420, 1700];
function POOL_HIT(x, y) { return inside(POOL, x, y); }
poolShape.setAttribute('points', POOL.join(' '));
function inPool(x, y) {                                // a spot he can swim to: inside the outline, off its edges
  x = Math.min(680, Math.max(20, x)); y = Math.min(1790, Math.max(1495, y));
  for (let i = 0; i < 20 && !POOL_HIT(x, y + 25); i++) { x += (SPLASH_AT[0] - x) * 0.15; y += (SPLASH_AT[1] - y) * 0.15; }
  return [x, y];
}
// The shore: the side of the ground that meets the water. shore(x, y) is the bit of it nearest a spot, as where he
// stands on the rock and where he lands in the water from there.
const SHORE = GROUND.slice(13);
function shore(x, y) {
  let best = null, bd = Infinity;
  for (let i = 1; i < SHORE.length; i++) {
    const [ax, ay] = SHORE[i - 1], [bx, by] = SHORE[i], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (len * len)));
    const px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py);
    if (d < bd) { bd = d; let n = [dy / len, -dx / len]; if (!inside(GROUND, px + n[0] * 10, py + n[1] * 10)) n = [-n[0], -n[1]]; best = { p: [px, py], n }; }
  }
  const { p: [px, py], n: [nx, ny] } = best;
  return { land: onGround(px + nx * 20, py + ny * 20), water: inPool(px - nx * 60, py - ny * 60) };
}
// Where along the shore to cross between rock and water so the whole trip is shortest: the walk on the rocks (around
// the pool if need be) plus the swim. in: from the rocks into the water at `to`; out: from the water to `to` on land.
const pathLen = (a, pts) => pts.reduce((s, p) => ({ d: s.d + Math.hypot(p[0] - s.at[0], p[1] - s.at[1]), at: p }), { d: 0, at: a }).d;
function bestShore(to, into) {
  const from = [neo.x, neo.y], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), cands = [];
  for (let i = 1; i < SHORE.length; i++) {
    const [ax, ay] = SHORE[i - 1], [bx, by] = SHORE[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 25));
    for (let k = 0; k <= n; k++) {
      const c = shore(ax + (bx - ax) * k / n, ay + (by - ay) * k / n);
      c.lb = into ? d(from, c.land) + d(to, c.water) : d(from, c.water) + d(c.land, to);   // as the crow flies: never more than the real trip
      cands.push(c);
    }
  }
  cands.sort((a, b) => a.lb - b.lb);                   // the likeliest first; stop once no straight line could beat the best walk
  let best = cands[0], bd = Infinity;
  for (const c of cands) {
    if (c.lb >= bd) break;
    const t = into ? pathLen(from, route(from, c.land)) + d(to, c.water) : d(from, c.water) + pathLen(c.land, route(c.land, to));
    if (t < bd) { bd = t; best = c; }
  }
  return best;
}
const nearEdge = () => neo.scene === 'kaaterskill' && !neo.water && !crossing && Math.hypot(neo.x - EDGE[0], neo.y - EDGE[1]) < 40;
function splash(x, y, h) {                             // a ring and a few drops where he hits the water
  const g = el('g', { class: 'splash', transform: `translate(${x} ${y}) scale(${h / 500})` });
  falls.insertBefore(g, neoG.parentNode === falls ? shadow : null);
  el('ellipse', { rx: 170, ry: 46 }, g);
  for (let i = 0; i < 9; i++) {
    const c = el('circle', { r: 7 + (i % 3) * 3, cy: -10 }, g), a = Math.PI * (0.15 + 0.7 * i / 8);
    c.style.setProperty('--dx', `${Math.cos(a) * -190}px`); c.style.setProperty('--dy', `${-120 - Math.sin(a) * 160}px`);
  }
  setTimeout(() => g.remove(), 900);
}
// the moves: hop (an arc from one spot to another), sink and rise (in and out of the water where he is)
function play(kind, opts, then) { neo.anim = { kind, t: 0, then, ...opts }; neo.arrive = null; }
function animate(dt) {
  const A = neo.anim; A.t = Math.min(1, A.t + dt / A.dur);
  const e = A.t;
  if (A.ha) neo.hFix = A.ha + (A.hb - A.ha) * e;   // between perches his size eases across
  if (A.kind === 'hop') {                              // feet along an arc; he's drawn at the size of wherever his feet are
    const s = e < 0.5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2;
    neo.x = A.a[0] + (A.b[0] - A.a[0]) * e;
    neo.y = A.a[1] + (A.b[1] - A.a[1]) * s - Math.sin(Math.PI * e) * A.lift;
    if (A.ha) face('leap', A.b[0] < A.a[0]); else { face('side', A.b[0] < A.a[0]); neo.frame = e < 0.5 ? 2 : 6; }
  } else if (A.kind === 'sink' || A.kind === 'rise') { if (neo.water || A.kind === 'rise') tread(); neo.sub = A.kind === 'sink' ? SUB * (1 - (1 - e) ** 3) : SUB * (1 - e) ** 2; }
  draw();
  if (e < 1) return;
  neo.anim = null; A.then?.();
}
function jumpIn(land) {                               // land: where he hits the water; then he swims on to swimTo
  const to = inPool(...(neo.swimTo || SPLASH_AT)), at = land || to; neo.swimTo = null; neo.route = [];
  if (quiet) { neo.water = true; neo.sub = SUB; [neo.x, neo.y] = to; [neo.tx, neo.ty] = to; tread(); return draw(); }
  const h = heightAt();
  play('hop', { a: [neo.x, neo.y], b: at, lift: h * 0.45, dur: 0.75 }, () => {
    neo.water = true; [neo.tx, neo.ty] = to; tread();
    splash(neo.x, neo.y, heightAt());
    play('sink', { dur: 0.3 });
  });
}
function climbOut(then, toward) {                     // toward: where he's headed, so he gets out on the nearest bit of shore
  if (neo.anim) { const prev = neo.anim.then; neo.anim.then = () => { prev?.(); climbOut(then, toward); }; return; }
  if (!neo.water) return then?.();
  const s = toward ? bestShore(toward, false) : shore(neo.x, neo.y);   // out where the swim plus the walk on is shortest
  const out = () => {
    if (quiet) { neo.water = false; neo.sub = 0; [neo.x, neo.y] = s.land; [neo.tx, neo.ty] = [neo.x, neo.y]; draw(); return then?.(); }
    play('rise', { dur: 0.35 }, () => {
      neo.water = false; neo.sub = 0;
      play('hop', { a: [neo.x, neo.y], b: s.land, lift: heightAt() * 0.35, dur: 0.7 }, () => {   // back up onto the rock, a step past the edge
        [neo.tx, neo.ty] = [neo.x, neo.y]; face('idle'); draw(); then?.();
      });
    });
  };
  walkTo(...s.water, out);                             // swim to that bit of shore first
}

// ── Broadway: no ladders, no lines: he leaps onto the buildings, clings to them facing out, and pounces between them ──
// Each building: where a click counts (photo pixels, x0 y0 x1 y1) and the spots he can cling to: his feet, how tall he's
// drawn there (further down the street, smaller), and which side the wall is on (the pose has it on his left, screen
// right; on the left side of the street he's mirrored). The tower at the far end of the street is the King Kong spot.
// every building he can climb: its outline (a box, nearest buildings first where boxes meet) and a perch or two, each
// [x, y (his feet), his height there, facing]. He clings wherever you click on a wall, at a size eased between its perches.
// The first six keep their places: the stars and the near walls are picked out by number
const BUILDINGS = [
  { hit: [0, 280, 205, 1900], perches: [[170, 1180, 520, true], [182, 1700, 560, true]] },     // fire escapes, near left
  { hit: [205, 660, 310, 1880], perches: [[275, 930, 280, true], [278, 1350, 300, true]] },    // red brick and its cream face, left
  { hit: [515, 1180, 605, 1760], perches: [[548, 1300, 80, false]], front: true },             // the tower at the end of the street
  { hit: [755, 1055, 910, 1450], perches: [[790, 1250, 170, false], [800, 1420, 175, false]], front: true },   // the tall dark one
  { hit: [910, 845, 1100, 1330], perches: [[960, 1060, 250, false], [1000, 1280, 255, false]] },   // glass top, right
  { hit: [1110, 110, 1333, 1880], perches: [[1160, 740, 540, false], [1155, 1380, 560, false]] }, // the corner tower, near right
  { hit: [690, 1170, 755, 1800], perches: [[724, 1450, 120, false]], front: true },             // 401 Broadway, down the street
  { hit: [605, 1340, 690, 1800], perches: [[648, 1530, 100, false]], front: true },             // the dark blue top behind it
  { hit: [310, 1295, 392, 1850], perches: [[350, 1560, 200, true]] },                           // the white one with the cornice, left
  { hit: [392, 1440, 505, 1850], perches: [[450, 1660, 150, true]] },                           // grey, behind the billboard, left
  { hit: [1040, 1330, 1110, 1800], perches: [[1075, 1520, 320, false]] },                       // white columns, right
  { hit: [950, 1330, 1040, 1800], perches: [[995, 1570, 260, false]] },                         // the carved one next to it
  { hit: [850, 1450, 950, 1850], perches: [[900, 1660, 210, false]], front: true },             // dark low front, right
  { hit: [755, 1450, 850, 1880], perches: [[800, 1690, 190, false]], front: true },             // the low ones with fire escapes
];
const PERCHES = BUILDINGS.flatMap((b) => b.perches);
const perchNear = (x, y) => PERCHES.reduce((a, p) => Math.hypot(p[0] - x, p[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? p : a);
const perchAt = (x, y) => {   // a click on a building: its perch nearest the click; on the street: the near wall on that side;
  const b = BUILDINGS.find(({ hit: [x0, y0, x1, y1] }) => x >= x0 && x <= x1 && y >= y0 && y <= y1);   // anywhere else: the nearest wall
  if (b) {                                                // right where you clicked: his middle on the spot, inside the wall
    const [x0, y0, x1, y1] = b.hit, ps = [...b.perches].sort((p, q) => p[1] - q[1]), lo = ps[0], hi = ps.at(-1);
    const t = hi[1] === lo[1] ? 0 : Math.min(1, Math.max(0, (y - lo[1]) / (hi[1] - lo[1]))), ph = lo[2] + (hi[2] - lo[2]) * t;
    const W = SCENES.broadway.w, m = ph * FW / FH / 2;   // and the whole of him inside the photo
    const p = [Math.min(W - m, x1 - ph * 0.15, Math.max(m, x0 + ph * 0.15, x)), Math.min(y1, Math.max(y0 + ph * 0.95, y + ph * 0.5)), ph, lo[3]];
    p.on = b; return p;
  }
  return y > 1760 ? sidePerch(x > SCENES.broadway.w / 2) : perchNear(x, y);
};
const sidePerch = (right) => (right ? BUILDINGS[5] : BUILDINGS[0]).perches[1];   // low on the near building, left or right
function climb(p, then) {
  const [px, py, ph] = p;
  if (neo.wall && Math.hypot(px - neo.x, py - neo.y) < 4) return then?.();   // already there
  const done = () => { cling(p); draw(); then?.(); };
  if (quiet) return done();
  const h0 = heightAt(), d = Math.hypot(px - neo.x, py - neo.y);
  const lift = (neo.wall ? Math.max(h0, ph) * 0.5 : h0 * 0.35) + d * 0.12;   // off the street a spring, wall to wall a big arc
  play('hop', { a: [neo.x, neo.y], b: [px, py], lift, dur: 0.5 + d / 2200, ha: h0, hb: ph }, done);
}
function cling(p) { const [px, py, ph, flip] = p; neo.wall = p; neo.hFix = ph; [neo.x, neo.y] = [px, py]; [neo.tx, neo.ty] = [px, py]; face('cling', flip); }

// ── stars: a few spots in each photo, a faint hint that you can click around to move him; he can still go anywhere.
// [x, y] are his feet (on Broadway, a perch; the star sits on the wall at his middle) ──
const BROADWAY_VP = [560, 1480];                       // where the street's lines meet, at the tower at its end
const SPOTS = {                                        // four each, spread out: near, far, left, right
  soho: [SCENES.soho.start, [1050, 1940], [420, 1650], [680, 1400]].map((p) => clampTo('soho', ...p)),   // on the cobbles, clear of the road words
  kaaterskill: [SCENES.kaaterskill.start, [150, 1380], [820, 1600], [420, 1700]],   // the near bank, the far beach, the rocks, the water
  broadway: [BUILDINGS[0].perches[1], BUILDINGS[2].perches[0], BUILDINGS[4].perches[0], BUILDINGS[5].perches[0]],   // low left, the far tower, right, high right
};
Object.entries(SPOTS).forEach(([id, list]) => {
  const g = el('g', { class: 'spots', 'aria-hidden': 'true' }); sceneSvg(id).querySelector('.photo').after(g);
  list.forEach((p) => {
    const wall = id === 'broadway', size = wall ? Math.max(40, p[2] * 0.12) : Math.max(34, SCENES[id].k * (p[1] - SCENES[id].horizon) * 0.09);
    const at = wall ? [p[0], p[1] - p[2] * 0.5] : [p[0], p[1] - size * 0.6];
    const s = el('g', { class: 'spot', transform: `translate(${at[0]} ${at[1]})` }, g);
    el('image', { href: 'favicon.svg', x: -size, y: -size, width: size * 2, height: size * 2 }, s);   // the menu's star
    if (wall && !BUILDINGS.some((b) => b.front && b.perches.includes(p))) {   // on a side wall: laid flat on it, its width
      const left = p[3], x = at[0] + (left ? -1 : 1) * size * 0.7;   // tucked onto the wall, off its edge
      const [vx, vy] = BROADWAY_VP, a = Math.atan2(vy - at[1], Math.abs(vx - x)) * (left ? 1 : -1);   // running toward the end of the street,
      const t = Math.max(-0.6, Math.min(0.6, a)), f = 0.62;           // tilted at most ~35° and foreshortened, so it still reads as a star
      s.setAttribute('transform', `matrix(${Math.cos(t) * f} ${Math.sin(t) * f} 0 1 ${x} ${at[1]})`);
    }
  });
});

// where he goes for each card: under its sign, or next to the thing it's about (all in SoHo)
const STAND = { about: [430, 1730], projects: [300, 1640], resume: [1000, 1640], contact: [470, 1570], hobitual: [600, 1450],
  client: [640, 1500], bin: [1080, 1700] };

// talk: hover or tap him
el('path', { d: 'M540 1010 Q540 960 590 960 L860 960 Q910 960 910 1010 L910 1050 Q910 1100 860 1100 L680 1100 L620 1150 L640 1100 L590 1100 Q540 1100 540 1050 Z' }, bubble);
el('text', { x: 725, y: 1018 }, bubble).textContent = "HEY, I'M NEO!";
el('text', { x: 725, y: 1062 }, bubble).textContent = 'CLICK THE STREET';
neoG.addEventListener('mouseenter', () => { if (!neo.air) bubble.classList.add('on'); });
neoG.addEventListener('mouseleave', () => bubble.classList.remove('on'));
neoG.addEventListener('click', (e) => { e.stopPropagation(); bubble.classList.toggle('on'); });

// click or tap the ground and he walks there
const toPhoto = (id, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sceneSvg(id).getScreenCTM().inverse()); return [p.x, p.y]; };
// phones: a tap that just misses a sign, a word on the road or a scribbled spot still counts, for the nearest one
// within a fingertip; where two sit close, whichever is nearer gets it
function snap(id, e) {
  let best = null, bd = 24;
  sceneSvg(id).querySelectorAll('.sign, .road, .feat').forEach((n) => {
    const r = (n.querySelector('.hit') || n).getBoundingClientRect();
    const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
    if (d < bd) { bd = d; best = n; }
  });
  if (!best) return false;
  if (best.getAttribute('target') === '_blank') open_(best.getAttribute('href'));
  else best.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  return true;
}
const open_ = (url) => window.open(url, '_blank', 'noopener');
Object.keys(prints).forEach((id) => sceneSvg(id).querySelector('.photo').addEventListener('click', (e) => {
  if (id === focused && phone.matches && snap(id, e)) return e.stopPropagation();
  if (id !== focused) return;
  e.stopPropagation();
  const [x, y] = toPhoto(id, e);
  if (id !== neo.scene || crossing || neo.anim) late = [id, x, y]; else goTo(id, x, y);
}));
function goTo(id, x, y) {
  clearTimeout(setOff);                                // you've sent him somewhere else
  if (id === 'broadway') return climb(perchAt(x, y));
  if (id !== 'kaaterskill') return walkTo(x, y);
  const wet = POOL_HIT(x, y);
  if (wet && neo.water) walkTo(x, y);                  // swim over
  else if (wet) { const s = bestShore([x, y], true); neo.swimTo = [x, y]; walkTo(...s.land, () => jumpIn(s.water)); }   // in where the walk plus the swim is shortest
  else if (neo.water) climbOut(() => walkTo(x, y), [x, y]);
  else walkTo(x, y);
}
// desktop: scrolling walks him up and down the street; arrow keys walk him around
$('desk').addEventListener('wheel', (e) => {
  if (phone.matches || crossing || neo.scene !== focused) return;
  e.preventDefault(); walkTo(neo.tx, neo.ty - e.deltaY * 0.5);
}, { passive: false });
addEventListener('keydown', (e) => {
  const k = { ArrowLeft: [-70, 0], ArrowRight: [70, 0], ArrowUp: [0, -45], ArrowDown: [0, 45] }[e.key];
  if (!k || crossing || e.target.closest?.('a, button, [tabindex], summary')) return;
  e.preventDefault(); walkTo(neo.tx + k[0], neo.ty + k[1]);
});

function arrive(src) { const im = new Image(); im.src = src; return im.decode().catch(() => {}); }

// ── the drawer ───────────────────────────────────────────────────────────────────────────
let current = null, setOff = 0;                        // setOff: he sets off for a card's sign once the print has slid over
function open(id, from) {
  if (!CARDS[id]) return;
  const slides = !quiet && !document.body.classList.contains('drawer-open'); clearTimeout(setOff);
  document.querySelectorAll('.sign.on, .feat.on, .road.on').forEach((n) => n.classList.remove('on'));
  from?.classList.add('on');
  detail.innerHTML = CARDS[id]; current = id; closeMenu();
  document.body.classList.add('drawer-open'); panel.scrollTop = 0;
  if (id === 'hobitual') svg.appendChild(coin); else coin.remove();
  history.replaceState(null, '', `#${id}`);
  const stand = STAND[id] || STAND[id.replace(/^proj\d$/, 'projects')];
  // (walking while it slides makes the browser redraw the whole print every frame, and the card stutters in)
  const go = () => cross('soho', () => walkTo(...stand));
  if (stand) {
    if (slides && neo.scene === 'soho' && !crossing) { Object.assign(neo, { tx: neo.x, ty: neo.y, arrive: null, route: [] }); setOff = setTimeout(go, phone.matches ? 760 : 510); }
    else go();
  }
}
function shut() {
  clearTimeout(setOff);
  current = null; document.body.classList.remove('drawer-open'); coin.remove();
  setTimeout(() => { if (!current) detail.innerHTML = ''; }, 520);   // the card slides out with its words still on it
  document.querySelectorAll('.sign.on, .feat.on, .road.on').forEach((n) => n.classList.remove('on'));
  history.replaceState(null, '', location.pathname);
}
closeBtn.addEventListener('click', shut);
PROJECTS.forEach((p, i) => { CARDS[`proj${i}`] = `<p class="kicker">Projects</p><h2>${p.title}</h2>${proj(p).replace(/<h3>.*?<\/h3>/, '')}`; });

// ── the menu: the star opens it ──────────────────────────────────────────────────────────
const menu = $('menu'), menuBtn = $('menuBtn'), scrim = $('scrim');
const row = (label, act) => `<li><button type="button" class="row" data-act="${act}">${label}</button></li>`;
const link = (label, href) => `<li><a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}${href.startsWith('http') ? ' ↗' : ''}</a></li>`;
$('menuList').innerHTML = [
  row('About me', 'card:about'),
  `<li><details><summary>Projects</summary><ul>${row('All projects', 'card:projects')}${PROJECTS.map((p, i) => row(p.title, `card:proj${i}`)).join('')}</ul></details></li>`,
  row('Client work', 'card:client'),
  row('Résumé', 'card:resume'),
  row('Say hi', 'card:contact'),
  `<li><details><summary>Places</summary><ul>${Object.entries(SCENES).map(([id, sc]) => row(sc.name, `go:${id}`)).join('')}</ul></details></li>`,
  row('Old versions', 'card:bin'),
  `<li><details><summary>Links</summary><ul>${link('GitHub', 'https://github.com/Neo-Land')}${link('LinkedIn', 'https://www.linkedin.com/in/nehemiaslandaverde/')}${link('Email', `mailto:${EMAIL}`)}${link('Résumé (PDF)', 'Nehemias-Landaverde-Resume.pdf')}</ul></details></li>`,
  `<li><button type="button" class="row switch" id="calmBtn" role="switch" aria-checked="${quiet}">Reduce motion<span class="knob" aria-hidden="true"></span></button></li>`,
].join('');
$('calmBtn').addEventListener('click', (e) => {         // stays open, so you see the switch flip
  quiet = !quiet; store.set('calm', quiet ? '1' : '0');
  e.currentTarget.setAttribute('aria-checked', String(quiet)); document.documentElement.classList.toggle('calm', quiet);
});
function menuMarks() { menu.querySelectorAll('[data-act^="go:"]').forEach((b) => b.classList.toggle('here', b.dataset.act === `go:${focused}`)); }
menuMarks();
function openMenu() {
  menu.hidden = false; scrim.hidden = false; document.body.classList.add('menu-open'); menuBtn.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => menu.querySelector('button, a, summary').focus({ preventScroll: true }));
}
function closeMenu() {
  if (!document.body.classList.contains('menu-open')) return;
  document.body.classList.remove('menu-open'); scrim.hidden = true; menuBtn.setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!document.body.classList.contains('menu-open')) menu.hidden = true; }, 450);
}
menuBtn.addEventListener('click', () => (document.body.classList.contains('menu-open') ? closeMenu() : openMenu()));
$('menuClose').addEventListener('click', () => { closeMenu(); menuBtn.focus(); });
scrim.addEventListener('click', closeMenu);
menu.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) { if (e.target.closest('a')) closeMenu(); return; }
  const [kind, arg] = b.dataset.act.split(':');
  closeMenu();
  if (kind === 'card') return open(arg);
  if (current) shut();                                 // off to a place, the one he's in too: the card makes way
  (phone.matches ? hop : cross)(arg);
});
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (document.body.classList.contains('menu-open')) { closeMenu(); menuBtn.focus(); } else if (current) shut();
});

// ── photos, sizes, phones ────────────────────────────────────────────────────────────────
// the 1200 px photos cover phones and ordinary desktop screens; the full 2000 px ones only go to sharp (retina) or very
// tall screens. Once a screen has earned the full ones it keeps them, so a resize never swaps a photo back and forth
const hiRes = matchMedia('(min-resolution: 1.5dppx), (min-height: 1450px)');
let sharp = false;
const photoSrc = (id) => (!phone.matches && (sharp ||= hiRes.matches) ? SCENES[id].src : SCENES[id].small);
function loadPhoto(id) {
  const src = photoSrc(id), im = sceneSvg(id).querySelector('.photo'), was = im.getAttribute('href');
  if (was === src) return;
  const put = () => { im.setAttribute('href', src); if (id === 'soho') document.querySelectorAll('.lit').forEach((n) => n.setAttribute('href', src)); };
  if (!was) return put();
  arrive(src).then(put);                               // a swap later on waits for the new photo, so the print never blanks
}
hiRes.addEventListener('change', () => { if (hiRes.matches) Object.keys(SCENES).forEach(loadPhoto); });
function hint() {
  const where = { soho: 'pick a sign on the street', kaaterskill: 'click the water for a swim', broadway: 'click a building to leap onto it' }[focused] || 'click the photo to walk around';
  const tap = { soho: 'tap a sign', kaaterskill: 'tap the water for a swim', broadway: 'tap a building' }[focused];
  $('hint').textContent = phone.matches ? `${tap[0].toUpperCase() + tap.slice(1)} · swipe for more` : `★ for the menu · ${where}`;
}
function centre(smooth) {                              // phones: scroll the print so Neo is in view
  if (!phone.matches || neo.scene !== focused) return;
  const p = prints[focused], s = sceneSvg(focused);
  p.scrollTo({ left: (neo.x / SCENES[focused].w) * s.getBoundingClientRect().width - innerWidth / 2, behavior: smooth && !quiet ? 'smooth' : 'auto' });
}
function fit() {
  if (!neo.air) { [neo.x, neo.y] = clampTo(neo.scene, neo.x, neo.y); [neo.tx, neo.ty] = clampTo(neo.scene, neo.tx, neo.ty); draw(); }
  Object.entries(SCENES).forEach(([id, sc]) => sceneSvg(id).setAttribute('viewBox', `0 0 ${sc.w} 2000`));   // the whole photo, phones too
  loadPhoto(focused); hint(); centre();
}
function scales() {                                    // how far a print shrinks off to the side (and on phones, above a card's sheet)
  const H = innerHeight, root = document.documentElement.style;   // desktop: the side prints are 72% and 74% of the desk tall
  root.setProperty('--s-left', (0.72 * H / (H - 96)).toFixed(4)); root.setProperty('--s-right', (0.74 * H / (H - 96)).toFixed(4));
  Object.values(prints).forEach((p) => {
    if (!phone.matches) { p.style.removeProperty('--s-side'); p.style.removeProperty('--s-sheet'); return; }
    const w = p.offsetWidth, arn = parseFloat(getComputedStyle(p).getPropertyValue('--arn'));
    p.style.setProperty('--s-side', (innerWidth * 0.58 / w).toFixed(4));
    p.style.setProperty('--s-sheet', (((panel.offsetHeight * 2) / 3 - 44) * arn / w).toFixed(4));   // the sheet is 60svh tall
  });
}
phone.addEventListener('change', () => { scales(); fit(); }); scales(); fit();
addEventListener('resize', scales);
// the spinning star stays up until what's on screen has arrived: the photos you can see, Neo, and the fonts
// (all three prints, sized to the screen), Neo standing and walking, and the fonts; then, still behind it, the browser does each first-time job
// once (the menu's blur, a card, Neo drawn over the desk) so the first click doesn't pay for it. It gives up after 8 s
const frames2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
async function warmUp() {                              // behind the star, with nothing moving: open it all once, then put it back
  const b = document.body, card = !current;            // (a card already open from the address is left as it is)
  b.classList.add('warming');
  if (card) { detail.innerHTML = CARDS.projects; b.classList.add('drawer-open'); }
  menu.hidden = false; b.classList.add('menu-open');
  overlay.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`); parts.forEach((n) => overlay.appendChild(n)); draw();
  await frames2();
  if (card) { b.classList.remove('drawer-open'); detail.innerHTML = ''; }
  b.classList.remove('menu-open'); menu.hidden = true; putIn(neo.scene); draw();
  await frames2();
  b.classList.remove('warming');
}
const seen = Object.keys(SCENES);                     // every print is on screen, phones included
seen.forEach(loadPhoto);
Promise.race([
  Promise.all([...seen.map((id) => arrive(photoSrc(id))), ...['idle', 'front', 'back', 'side'].map((k) => arrive(SHEETS[k])), document.fonts.ready]),
  new Promise((r) => setTimeout(r, 8000)),
]).then(() => warmUp().catch(() => {})).then(() => {
  if (quiet) return $('loader').remove();            // calm: no fade to wait for
  ['swim', 'cling', 'leap'].forEach((k) => arrive(SHEETS[k]));   // the rest right after: no one can dive or leap that fast
  const l = $('loader'); l.classList.add('done'); l.addEventListener('transitionend', () => l.remove(), { once: true }); });
Object.values(prints).forEach((p) => p.addEventListener('scroll', () => {
  if (!phone.matches || p !== prints[focused] || crossing || neo.scene !== focused) return;
  const scale = sceneSvg(focused).getBoundingClientRect().width / SCENES[focused].w;
  walkTo((p.scrollLeft + innerWidth / 2) / scale, neo.ty);
}, { passive: true }));
// phones: drag the front print sideways and it follows your finger; let go past a third of a thumb's sweep and the
// next print in that direction comes round, Neo with it; short of that it springs back
let touch = null;
const desk = $('desk');
desk.addEventListener('touchstart', (e) => {
  touch = e.touches.length === 1 && phone.matches && !document.body.classList.contains('drawer-open') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, side: null } : null;
}, { passive: true });
desk.addEventListener('touchmove', (e) => {
  if (!touch) return;
  const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y;
  if (touch.side === null && Math.hypot(dx, dy) > 10) touch.side = Math.abs(dx) > Math.abs(dy);   // sideways, or not a swipe
  if (!touch.side) return;
  const p = prints[focused]; p.style.transition = 'none'; p.style.translate = `${dx * 0.8}px 0`;
}, { passive: true });
function release() { const p = prints[focused]; p.style.transition = ''; p.style.translate = ''; }
desk.addEventListener('touchend', (e) => {
  if (!touch) return;
  const t = e.changedTouches[0], dx = t.clientX - touch.x, side = touch.side; touch = null;
  if (!side) return release();
  const to = Math.abs(dx) > Math.min(60, innerWidth * 0.15) && RING[(RING.indexOf(focused) + (dx < 0 ? 1 : 2)) % 3];
  const p = prints[focused];
  if (to) {                                            // the drag eases out at the slide's own pace, so the print never swings back first
    p.style.transition = ''; p.classList.add('flung'); hop(to); requestAnimationFrame(() => { p.style.translate = ''; });
    setTimeout(() => p.classList.remove('flung'), 800);
  } else release();
}, { passive: true });
desk.addEventListener('touchcancel', () => { touch = null; release(); }, { passive: true });
// the quick way over, for phones: the prints turn at once and Neo steps in from the side, rather than walking out first
function hop(to) {
  late = null; clearTimeout(setOff);
  if (to === focused && to === neo.scene) return;
  Object.assign(neo, { anim: null, air: null, water: false, sub: 0, wall: null, hFix: 0, route: [], swimTo: null, arrive: null });
  crossing = false;
  bubble.classList.remove('on'); closeMenu();
  const fromRight = prints[to].dataset.slot === 'right', sc = SCENES[to];
  neo.scene = to;
  if (to === 'broadway') {                             // no street to stand on: he springs in from the side straight onto the near wall
    const p = sidePerch(!fromRight); [neo.x, neo.y] = [fromRight ? -60 : sc.w + 60, p[1]]; neo.hFix = p[2];
    putIn(to); focus(to); draw(); centre(); return climb(p);
  }
  [neo.x, neo.y] = clampTo(to, fromRight ? -99999 : 99999, sc.start[1]); [neo.tx, neo.ty] = [neo.x, neo.y];
  putIn(to); focus(to); face('idle'); draw(); centre();
  walkTo(...sc.start);
}
const start = location.hash.slice(1); if (CARDS[start]) open(start);
requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('ready')));
