// The street: hand-drawn signs and marker scribbles over a photo, each one opening a card in the panel.
// Everything is drawn in the photo's own pixels (the SVG's viewBox is the photo, 1333 × 2000), so it scales with it.
const NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const svg = $('scene'), signsG = $('signs'), featG = $('features'), detail = $('detail'), panel = $('panel'), closeBtn = $('close');
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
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


// ── Neo walks the street ─────────────────────────────────────────────────────────────────
// The sprites (render_neo.py) are 347 × 560 frames covering 1.9 m, feet on the bottom edge. The street is a flat plane
// seen at eye height, so his size is proportional to how far his feet are below the horizon.
const FW = 347, FH = 560, HORIZON = 1250, K = 1.25;    // frame height (photo px) = K × (feet y − horizon)
const SHEETS = { idle: 'img/neo-idle.webp', front: 'img/neo-front.webp', back: 'img/neo-back.webp', side: 'img/neo-side.webp' };
const neoG = $('neo'), view = $('neoView'), sheet = $('neoSheet'), shadow = $('shadow'), bubble = $('bubble');
const Y_FAR = 1430;
const yNear = () => phone.matches ? 1800 : 1975;      // on phones he stays a little further off, so he doesn't hide the signs
function clampToStreet(x, y) {                         // the cobbles narrow toward the vanishing point
  y = Math.min(yNear(), Math.max(Y_FAR, y));
  const t = (y - HORIZON) / 680, half = K * (y - HORIZON) * 0.12;
  return [Math.min(560 + 690 * t - half, Math.max(560 - 440 * t + half, x)), y];
}
const neo = { x: 530, y: 1930, tx: 530, ty: 1930, dir: 'idle', flip: false, frame: 0, walked: 0 };
function draw() {
  const h = K * (neo.y - HORIZON), w = h * FW / FH;
  view.setAttribute('x', neo.x - w / 2); view.setAttribute('y', neo.y - h); view.setAttribute('width', w); view.setAttribute('height', h);
  view.setAttribute('viewBox', `${neo.frame * FW} 0 ${FW} ${FH}`);
  neoG.setAttribute('transform', neo.flip ? `matrix(-1 0 0 1 ${2 * neo.x} 0)` : '');
  shadow.setAttribute('cx', neo.x); shadow.setAttribute('cy', neo.y - h * 0.008); shadow.setAttribute('rx', h * 0.17); shadow.setAttribute('ry', h * 0.03);
  bubble.setAttribute('transform', `translate(${neo.x - 600} ${neo.y - h * 0.92 - 1150})`);
}
function face(dir, flip = false) {
  if (dir !== neo.dir) { sheet.setAttribute('href', SHEETS[dir]); sheet.setAttribute('width', dir === 'idle' ? FW : FW * 8); neo.dir = dir; neo.frame = 0; }
  neo.flip = flip;
}
function walkTo(x, y) { [neo.tx, neo.ty] = clampToStreet(x, y); if (quiet) { neo.x = neo.tx; neo.y = neo.ty; draw(); } }
let last = performance.now();
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const dx = neo.tx - neo.x, dy = neo.ty - neo.y, dist = Math.hypot(dx, dy);
  if (dist > 3) {
    const h = K * (neo.y - HORIZON), step = Math.min(dist, h * 0.62 * dt);   // about 1.1 m/s, slower on screen when far
    neo.x += dx / dist * step; neo.y += dy / dist * step;
    if (Math.abs(dx) > Math.abs(dy) * 1.4) face('side', dx < 0); else face(dy < 0 ? 'back' : 'front');
    neo.walked += step;
    const stride = h * 0.11;                           // a frame per ~0.2 m: 8 frames is one full two-step cycle
    if (neo.walked > stride) { neo.walked %= stride; neo.frame = (neo.frame + 1) % 8; }
    draw();
  } else if (neo.dir !== 'idle') { face('idle'); draw(); }
  requestAnimationFrame(tick);
}
draw(); requestAnimationFrame(tick);
addEventListener('load', () => Object.values(SHEETS).forEach((u) => { new Image().src = u; }));   // walk sheets after the page is up

// where he goes for each card: under its sign, or next to the thing it's about
const STAND = { about: [430, 1730], projects: [300, 1640], resume: [1000, 1640], contact: [470, 1570], hobitual: [600, 1450],
  client: [640, 1500], bin: [1080, 1700] };

// talk: hover or tap him
el('path', { d: 'M540 1010 Q540 960 590 960 L860 960 Q910 960 910 1010 L910 1050 Q910 1100 860 1100 L680 1100 L620 1150 L640 1100 L590 1100 Q540 1100 540 1050 Z' }, bubble);
el('text', { x: 725, y: 1018 }, bubble).textContent = "HEY, I'M NEO!";
el('text', { x: 725, y: 1062 }, bubble).textContent = 'CLICK THE STREET';
neoG.addEventListener('mouseenter', () => bubble.classList.add('on'));
neoG.addEventListener('mouseleave', () => bubble.classList.remove('on'));
neoG.addEventListener('click', (e) => { e.stopPropagation(); bubble.classList.toggle('on'); });

// click or tap the street and he walks there
const toPhoto = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
$('photo').addEventListener('click', (e) => walkTo(...toPhoto(e)));
// desktop: scrolling walks him up and down the street; arrow keys walk him around
$('print').addEventListener('wheel', (e) => {
  if (phone.matches) return;
  e.preventDefault(); walkTo(neo.tx, neo.ty - e.deltaY * 0.5);
}, { passive: false });
addEventListener('keydown', (e) => {
  const k = { ArrowLeft: [-70, 0], ArrowRight: [70, 0], ArrowUp: [0, -45], ArrowDown: [0, 45] }[e.key];
  if (!k || e.target.closest?.('a, button, [tabindex]')) return;
  e.preventDefault(); walkTo(neo.tx + k[0], neo.ty + k[1]);
});

// ── the panel ────────────────────────────────────────────────────────────────────────────
let current = null;
function open(id, from) {
  document.querySelectorAll('.on').forEach((n) => n !== bubble && n.classList.remove('on'));
  from?.classList.add('on');
  detail.innerHTML = CARDS[id]; current = id;
  if (STAND[id]) walkTo(...STAND[id]);
  panel.classList.add('open'); closeBtn.hidden = false;
  if (id === 'hobitual') svg.appendChild(coin); else coin.remove();
  history.replaceState(null, '', `#${id}`);
  if (matchMedia('(max-width: 700px)').matches) panel.scrollTop = 0;
  else detail.scrollIntoView({ block: 'nearest', behavior: quiet ? 'auto' : 'smooth' });
}
function shut() {
  detail.innerHTML = ''; current = null; panel.classList.remove('open'); closeBtn.hidden = true; coin.remove();
  document.querySelectorAll('.sign.on, .feat.on').forEach((n) => n.classList.remove('on'));
  history.replaceState(null, '', location.pathname);
}
closeBtn.addEventListener('click', shut);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) shut(); });
const start = location.hash.slice(1); if (CARDS[start]) open(start);

// ── phones: crop the sky so the street fills the height, start the swipe centred on Neo ──
function fit() {
  [neo.x, neo.y] = clampToStreet(neo.x, neo.y); [neo.tx, neo.ty] = clampToStreet(neo.tx, neo.ty); draw();
  $('hint').textContent = phone.matches ? 'Swipe along the street, tap a sign' : 'Pick a sign on the street ↖';
  svg.setAttribute('viewBox', phone.matches ? '0 560 1333 1440' : '0 0 1333 2000');
  const src = phone.matches ? 'img/soho-800.webp' : 'img/soho.webp';
  $('photo').setAttribute('href', src);
  document.querySelectorAll('.lit').forEach((im) => im.setAttribute('href', src));
  if (phone.matches) { const p = $('print'); p.scrollLeft = (neo.x / 1333) * svg.getBoundingClientRect().width - innerWidth / 2; }
}
phone.addEventListener('change', fit); fit();
$('print').addEventListener('scroll', () => {
  if (!phone.matches) return;
  const p = $('print'), scale = svg.getBoundingClientRect().width / 1333;
  walkTo((p.scrollLeft + innerWidth / 2) / scale, neo.ty);
}, { passive: true });
requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('ready')));
