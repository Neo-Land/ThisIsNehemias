// The season behind the photos, picked by the visitor's date: soft pieces drifting past (snow, peppermints, petals,
// fireflies, leaves). Everything is drawn in code, no images. It waits for the loading star to go, stands still in calm
// mode, and stops while the tab is hidden or a card or the menu is open (their frosted glass would be redrawn every frame).
const root = document.documentElement, body = document.body, TAU = Math.PI * 2;
export const seasonFor = (d) => {
  const m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 && day >= 19 && day <= 26) return 'christmas';
  return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'fall';
};
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // so the leaves are mottled the same way every visit

// ── the pieces: each is drawn once in a 64-unit box, then stamped wherever it's needed ──
const SOFT = 3.4;                                      // how far the edges melt, in those units
const blank = () => { const c = document.createElement('canvas'); c.width = c.height = 112; return c; };
const stamp = (draw) => {
  const c = blank(), g = c.getContext('2d'); g.scale(1.5, 1.5); g.translate(112 / 3, 112 / 3); g.lineCap = g.lineJoin = 'round'; draw(g);
  const out = blank(), o = out.getContext('2d'), at = [[0, 0, 1]];     // out of focus: the drawing laid over itself, nudged every way (Safari has no canvas blur)
  [[0.45, 6, 0.9], [0.9, 10, 0.65], [1.4, 14, 0.35]].forEach(([r, n, w]) => { for (let i = 0; i < n; i++) at.push([Math.cos(i * TAU / n) * r * SOFT * 1.5, Math.sin(i * TAU / n) * r * SOFT * 1.5, w]); });
  const sum = at.reduce((t, a) => t + a[2], 0); o.globalCompositeOperation = 'lighter';
  at.forEach(([x, y, w]) => { o.globalAlpha = w / sum; o.drawImage(c, x, y); }); return out;
};
const fade = (g, r, stops) => { const f = g.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([at, c]) => f.addColorStop(at, c)); return f; };
const down = (g, a, b) => { const f = g.createLinearGradient(0, -28, 0, 28); f.addColorStop(0, a); f.addColorStop(1, b); return f; };
const lines = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y, u, v, p, q]) => { g.moveTo(x, y); if (p === undefined) g.lineTo(u, v); else g.quadraticCurveTo(u, v, p, q); }); g.stroke(); };
const shape = (g, half) => { g.beginPath(); half.forEach(([x, y]) => g.lineTo(x, y)); [...half].reverse().forEach(([x, y]) => g.lineTo(-x, y)); g.closePath(); };
const dot = (rgb, core, a = 1) => stamp((g) => { g.fillStyle = fade(g, 32, [[0, `rgba(${rgb},${a})`], [core, `rgba(${rgb},${a * 0.85})`], [core + 0.14, `rgba(${rgb},${a * 0.28})`], [1, `rgba(${rgb},0)`]]); g.fillRect(-32, -32, 64, 64); });

// snow crystals: six arms with side branches [how far out, how long], round a hexagon or a plate
const crystal = (arms, hex, plate) => stamp((g) => {
  g.strokeStyle = fade(g, 30, [[0, '#ffffff'], [1, '#bcd6f2']]); g.fillStyle = 'rgba(200,224,248,.22)'; g.lineWidth = 3.4;
  for (let i = 0; i < 6; i++) {
    g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -29);
    arms.forEach(([y, l]) => { g.moveTo(-l * 0.87, -y - l * 0.5); g.lineTo(0, -y); g.lineTo(l * 0.87, -y - l * 0.5); }); g.stroke();
    if (plate) { g.beginPath(); g.moveTo(0, -29); g.lineTo(5, -23); g.lineTo(0, -16); g.lineTo(-5, -23); g.closePath(); g.fill(); g.stroke(); }
  }
  g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.sin(i * TAU / 6) * hex, -Math.cos(i * TAU / 6) * hex); g.closePath(); g.fill(); g.stroke();
});
const CRYSTALS = () => [crystal([[10, 6], [16, 10], [22, 6]], 6), crystal([[13, 13], [21, 7]], 9), crystal([[9, 5]], 11, true), crystal([[8, 9], [14, 7], [19, 5], [24, 4]], 4), crystal([[18, 11]], 13)];

const petalPath = (g) => { g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(-10, 20, -27, 4, -20, -15); g.bezierCurveTo(-16, -26, -7, -28, -4, -27); g.lineTo(0, -20); g.lineTo(5, -28); g.bezierCurveTo(12, -28, 21, -22, 22, -10); g.bezierCurveTo(24, 6, 10, 20, 0, 28); };
const petal = (deep, mid, pale, back) => [stamp((g) => {
  petalPath(g); const f = down(g, pale, deep); f.addColorStop(0.55, mid); g.fillStyle = f; g.fill(); g.save(); g.clip();
  lines(g, 'rgba(176,64,104,.3)', 1.2, [[0, 26, -2, 0, 0, -17], [0, 24, -12, 6, -12, -14], [0, 24, 12, 6, 12, -14], [0, 26, -19, 12, -19, -4], [0, 26, 19, 12, 19, -4]]);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-12, -10, 6, 15, 0.35, 0, TAU); g.fill(); g.restore();   // light along the curl
}), stamp((g) => { petalPath(g); g.fillStyle = down(g, mid, back); g.fill(); lines(g, 'rgba(150,50,90,.35)', 1.6, [[0, 26, -2, 0, 0, -17]]); })];
const blossom = (deep, pale) => stamp((g) => {
  for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.translate(0, -15.5); g.scale(0.62, 0.56); petalPath(g); g.fillStyle = down(g, pale, deep); g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(190,90,125,.4)'; g.stroke(); g.restore(); }
  g.fillStyle = '#b63a62'; g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.fill();
  for (let i = 0; i < 11; i++) { const a = i * TAU / 11, r = i % 2 ? 9 : 12; lines(g, '#c65b7d', 0.9, [[0, 0, Math.cos(a) * r, Math.sin(a) * r]]); g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 1.5, 0, TAU); g.fill(); }
});

// leaves: [front, back], the back duller, so they turn over as they fall
const MAPLE = [[0, -31], [3, -25], [8, -25], [6, -18], [8, -11], [13, -16], [14, -22], [18, -18], [25, -19], [23, -13], [30, -9], [24, -5], [20, 0], [13, 2], [19, 5], [23, 9], [16, 11], [10, 10], [2, 14]];
const OAK = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return [1 + 15 * Math.sin(Math.PI * t ** 0.85) * (1 + 0.34 * Math.sin(t * 25 - 1.2)), -29 + 48 * t]; });
const BIRCH = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return [18 * Math.sin(Math.PI * t ** 1.5 * 0.98 + 0.03) ** 0.9 * (i % 3 ? 1 : 0.9), -30 + 48 * t]; });
const VEINS = { maple: [[0, -24, 0, 12], [0, 11, 14, -2, 22, -13], [0, 11, -14, -2, -22, -13], [0, 11, 9, 7, 18, 8], [0, 11, -9, 7, -18, 8], [0, -6, 5, -14], [0, -6, -5, -14], [11, 0, 20, -6], [-11, 0, -20, -6]],
  oak: [-18, -9, 0, 9].flatMap((y) => [[0, y + 5, 6, y, 12, y - 4], [0, y + 5, -6, y, -12, y - 4]]).concat([[0, -25, 0, 19]]), birch: [-16, -8, 0, 8].flatMap((y) => [[0, y + 6, 7, y + 1, 13, y - 5], [0, y + 6, -7, y + 1, -13, y - 5]]).concat([[0, -26, 0, 18]]) };
const leaf = (half, veins, hot, mid, dark, vein, seed) => [stamp((g) => {
  const r = seeded(seed); shape(g, half); const f = fade(g, 34, [[0, mid], [0.55, hot], [1, dark]]); g.fillStyle = f; g.fill(); g.save(); g.clip();
  for (let i = 0; i < 16; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,20,8,.28)' : 'rgba(255,214,120,.22)'; g.beginPath(); g.ellipse(r() * 56 - 28, r() * 52 - 30, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, TAU); g.fill(); }   // mottled
  g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(0, -32, 32, 64); g.restore();   // folded along the middle
  lines(g, vein, 1.3, veins); lines(g, dark, 2.4, [[0, 13, 1, 24, 5, 31]]);
}), stamp((g) => { shape(g, half); g.fillStyle = dark; g.fill(); g.fillStyle = 'rgba(214,170,120,.28)'; g.fill(); lines(g, 'rgba(240,210,160,.4)', 1.3, veins); lines(g, dark, 2.4, [[0, 13, 1, 24, 5, 31]]); })];
const ginkgo = () => { const fan = (g) => { g.beginPath(); g.moveTo(0, 14); g.quadraticCurveTo(-18, 10, -29, -6); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + 0.84 * i / 12), n = Math.abs(i - 6) < 1 ? 17 : i % 2 ? 29 : 27; g.lineTo(Math.cos(a) * n, 4 + Math.sin(a) * n); } g.quadraticCurveTo(18, 10, 0, 14); };
  const ribs = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.13 + 0.074 * i); return [0, 13, Math.cos(a) * 25, 4 + Math.sin(a) * 24]; });
  return [stamp((g) => { fan(g); g.fillStyle = down(g, '#f0c64a', '#b98a22'); g.fill(); lines(g, 'rgba(120,84,14,.45)', 1, ribs); lines(g, '#b98a22', 2, [[0, 13, 1, 24, 5, 31]]); }), stamp((g) => { fan(g); g.fillStyle = '#a8842f'; g.fill(); lines(g, '#8a6a22', 2, [[0, 13, 1, 24, 5, 31]]); })]; };
const LEAVES = () => [leaf(MAPLE, VEINS.maple, '#c7431f', '#e8842c', '#7d2114', '#f2b25c', 1), leaf(MAPLE, VEINS.maple, '#dd7f22', '#f0b13c', '#96441a', '#ffdf94', 2), leaf(MAPLE, VEINS.maple, '#9c2622', '#cc4a2c', '#5a1417', '#e58a5c', 3),
  leaf(OAK, VEINS.oak, '#a9602a', '#cf8a3c', '#6a3617', '#e6b878', 4), leaf(BIRCH, VEINS.birch, '#d2a02e', '#eac255', '#8a621a', '#fff0b4', 5), ginkgo()];

const mint = () => stamp((g) => {                       // a peppermint: red and white turned round each other, even as the wallpaper
  for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); for (let r = 0; r <= 24; r += 3) { const a = i * TAU / 12 + r * 0.03; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let r = 24; r >= 0; r -= 3) { const a = (i + 1) * TAU / 12 + r * 0.03; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fillStyle = i % 2 ? '#c32a3a' : '#f6ece6'; g.fill(); }
  g.lineWidth = 2; g.strokeStyle = 'rgba(90,10,22,.55)'; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-8, -11, 9, 4.5, -0.7, 0, TAU); g.fill();
});
const cane = () => stamp((g) => {
  const path = () => { g.beginPath(); g.moveTo(-7, 28); g.lineTo(-7, -13); g.arc(3, -13, 10, Math.PI, 0); g.lineTo(13, -7); };
  g.lineWidth = 10; g.strokeStyle = '#5e1420'; path(); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#f6ece6'; path(); g.stroke();
  g.globalCompositeOperation = 'source-atop'; g.lineCap = 'butt'; g.lineWidth = 5; g.strokeStyle = '#c32a3a'; g.beginPath(); for (let k = -60; k < 70; k += 10) { g.moveTo(-32, k + 16); g.lineTo(32, k - 16); } g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-9, 27); g.lineTo(-9, -13); g.arc(3, -13, 12, Math.PI, -0.4); g.stroke();
});

// ── what drifts past. n: how many on a 1440 x 900 desk; fall and drift in px a second; sway: side to side; kinds: how
// often (w), how big, how solid. A piece with two sides turns over as it falls ──
const SEASONS = {
  winter: { n: 120, fall: [14, 38], drift: [-5, 8], sway: 13, spin: 0.35, kinds: () => [{ w: 6, art: [dot('232,241,252', 0.12)], size: [8, 18], alpha: [0.4, 0.9] }, { w: 3, art: CRYSTALS(), size: [18, 38], alpha: [0.6, 0.95] }, { w: 0.5, art: [dot('200,222,248', 0.6, 0.3)], size: [34, 60], alpha: [0.3, 0.5] }] },
  christmas: { n: 80, fall: [14, 34], drift: [-5, 7], sway: 12, spin: 0.5, kinds: () => [{ w: 6, art: [dot('255,250,245', 0.12)], size: [8, 18], alpha: [0.5, 0.95] }, { w: 2.4, art: CRYSTALS(), size: [18, 36], alpha: [0.65, 0.95] }, { w: 1, art: [mint(), cane()], size: [24, 38], alpha: [0.9, 1] }] },
  spring: { n: 104, fall: [18, 40], drift: [6, 24], sway: 22, spin: 0.8, kinds: () => [{ w: 6, art: [petal('#d4718f', '#f0a9bf', '#fde3ea', '#c86f8e'), petal('#c95f86', '#e893b0', '#fbd3df', '#b65a7e'), petal('#e39ab2', '#f7c6d4', '#fff1f5', '#d58ba5')], size: [15, 30], alpha: [0.65, 1] }, { w: 0.7, art: [blossom('#e58aa8', '#fde6ee'), blossom('#d9739a', '#f9cfdd')], size: [26, 38], alpha: [0.85, 1] }] },
  summer: { n: 120, fall: [-8, 6], drift: [-10, 10], sway: 20, blink: true, kinds: () => [{ w: 3, art: [dot('255,222,120', 0.1), dot('222,242,120', 0.1)], size: [30, 62], alpha: [0.8, 1] }, { w: 2, art: [dot('240,232,130', 0.14)], size: [12, 22], alpha: [0.5, 0.8] }] },
  fall: { n: 56, fall: [20, 44], drift: [-2, 20], sway: 30, spin: 0.7, kinds: () => [{ w: 1, art: LEAVES(), size: [26, 50], alpha: [0.75, 1] }] },
};

const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
canvas.className = 'season'; canvas.setAttribute('aria-hidden', 'true'); body.prepend(canvas);
let S = null, kinds = [], bits = [], W = 0, H = 0, raf = 0, last = 0, pace = 1, up = false, clock = 0;

function bit(anywhere) {
  let p = Math.random() * kinds.reduce((s, k) => s + k.w, 0); const k = kinds.find((q) => (p -= q.w) < 0) || kinds[0], near = Math.random();   // near: the big ones fall faster and show more
  return { im: pick(k.art), s: k.size[0] + (k.size[1] - k.size[0]) * near, a: k.alpha[0] + (k.alpha[1] - k.alpha[0]) * near, x: rnd(0, W), y: anywhere ? rnd(0, H) : -40,
    vy: S.blink ? rnd(...S.fall) : S.fall[0] + (S.fall[1] - S.fall[0]) * (near * 0.7 + Math.random() * 0.3), vx: rnd(...S.drift), t: rnd(0, 60), w: rnd(0.4, 1), r: rnd(0, TAU), vr: S.spin ? rnd(-S.spin, S.spin) : 0 };
}
function size() {
  const k = Math.min(devicePixelRatio || 1, 1.5), ow = W, oh = H;
  W = innerWidth; H = innerHeight;
  canvas.width = W * k; canvas.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0);
  if (!S) return;
  const n = Math.round(S.n * Math.min(1.5, Math.max(0.4, (W * H) / 1296000)));
  bits.forEach((b) => { b.x *= W / ow; b.y *= H / oh; }); bits.length = Math.min(bits.length, n); while (bits.length < n) bits.push(bit(true));   // a resize keeps them where they were
  paint(0);
}
function paint(dt) {
  ctx.clearRect(0, 0, W, H); clock += dt;
  const base = ctx.getTransform(), gust = S.blink ? 0 : Math.max(0, Math.sin(clock * 0.31) + Math.sin(clock * 0.13 + 1) - 0.7) * 26;   // now and then a breath of wind
  bits.forEach((b, i) => {
    b.t += dt; b.x += (b.vx + gust * b.w + Math.cos(b.t * b.w) * S.sway) * dt; b.y += (b.vy + (S.blink ? Math.sin(b.t * b.w * 1.3) * S.sway : 0)) * dt; b.r += b.vr * dt;
    if (S.blink) { b.x = (b.x + W + 40) % (W + 40); b.y = (b.y + H + 40) % (H + 40); }
    else if (b.y > H + 40) b = bits[i] = bit(false);
    else if (b.x > W + 40) b.x = -40; else if (b.x < -40) b.x = W + 40;
    let a = b.a, im = b.im;
    if (S.blink) { const p = (b.t * b.w * 0.32) % 1; a *= p < 0.1 ? p / 0.1 : p < 0.7 ? (1 - (p - 0.1) / 0.6) ** 1.4 : 0; if (a < 0.02) return; }   // a firefly: quick to light, slow to fade, then dark
    ctx.globalAlpha = a; ctx.translate(b.x, b.y); ctx.rotate(b.r);
    if (im.length) { const c = Math.cos(b.t * b.w * 1.1); im = im[c < 0 ? 1 : 0]; ctx.scale(1, Math.sign(c || 1) * Math.max(0.42, Math.abs(c))); }
    ctx.drawImage(im, -b.s / 2, -b.s / 2, b.s, b.s); ctx.setTransform(base);
  });
  ctx.globalAlpha = 1;
}
const resting = () => !S || document.hidden || root.classList.contains('calm') || body.classList.contains('drawer-open') || body.classList.contains('menu-open');
function tick(now) {
  raf = 0;
  if (resting()) return;
  const gap = now - last;
  if (gap > 14) { last = now; pace = Math.min(1, pace + 0.03); paint(Math.min(gap, 50) / 1000 * pace); }   // 60 a second is plenty, even on a faster screen
  raf = requestAnimationFrame(tick);
}
function wake() { if (up && !raf && !resting()) { pace = 0; last = performance.now(); raf = requestAnimationFrame(tick); } }   // picks up speed gently

export function setSeason(to) {
  S = SEASONS[to] || null; root.dataset.season = S ? to : 'none'; kinds = S ? S.kinds() : []; bits = [];
  size(); wake();
}
new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['class'] });
new MutationObserver(wake).observe(body, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', wake);
addEventListener('resize', size);
setSeason(seasonFor(new Date()));
// off the mark once the loading star goes
const loader = document.getElementById('loader'), start = () => { up = true; canvas.classList.add('on'); wake(); };
if (!loader) start();
else { const o = new MutationObserver(() => { if (loader.isConnected && !loader.classList.contains('done')) return; o.disconnect(); start(); });
  o.observe(loader, { attributes: true }); o.observe(body, { childList: true }); }
