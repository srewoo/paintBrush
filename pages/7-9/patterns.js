// Pattern colouring pages (ages 7-9): mandalas, a snowflake and zentangle-style animals.
// Shapes are generated with loops + trig below; numbers are rounded to 1 decimal.
// The `n` argument of every helper is the colour-by-number key (data-n); a string is a class instead.

const r1 = (n) => Math.round(n * 10) / 10;
const P = (x, y) => `${r1(x)},${r1(y)}`;
const rad = (d) => (d * Math.PI) / 180;
const pol = (cx, cy, r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
const key = (n) => (typeof n === 'number' ? ` data-n="${n}"` : n ? ` class="${n}"` : '');
const circ = (x, y, r, n) => `<circle${key(n)} cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`;
const ell = (x, y, rx, ry, n) => `<ellipse${key(n)} cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}"/>`;
const path = (d, n) => `<path${key(n)} d="${d}"/>`;
const poly = (pts, n) => `<polygon${key(n)} points="${pts.map((p) => P(p[0], p[1])).join(' ')}"/>`;
const ring = (count, off, fn) => Array.from({ length: count }, (_, i) => fn(off + (i * 360) / count, i)).join('');
const range = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
const eye = (x, y, r) => circ(x, y, r, 'k eye');

// Local frame at (x, y) facing angle a: u runs along a, v across it.
const frame = (x, y, a) => (u, v) => [x + u * Math.cos(rad(a)) - v * Math.sin(rad(a)), y + u * Math.sin(rad(a)) + v * Math.cos(rad(a))];

// Petal from radius ra to rb along angle a around (cx, cy), max half-width w. tear = rounded outer end.
const petal = (cx, cy, ra, rb, a, w, n, tear) => {
  const L = rb - ra;
  const f = (u, v) => frame(cx, cy, a)(ra + u, v);
  const [c1, c2, k] = tear ? [0.3, 1.05, 1.25] : [0.25, 0.75, 1.33];
  return path(`M${P(...f(0, 0))}C${P(...f(L * c1, w * k))} ${P(...f(L * c2, w * k))} ${P(...f(L, 0))}`
    + `C${P(...f(L * c2, -w * k))} ${P(...f(L * c1, -w * k))} ${P(...f(0, 0))}Z`, n);
};
const tri = (cx, cy, ra, rb, a, w, n) => poly([pol(cx, cy, ra, a - w), pol(cx, cy, rb, a), pol(cx, cy, ra, a + w)], n);
const kite = (cx, cy, ra, rm, rb, a, w, n) => poly([pol(cx, cy, ra, a), pol(cx, cy, rm, a - w), pol(cx, cy, rb, a), pol(cx, cy, rm, a + w)], n);
const ngon = (cx, cy, r, sides, off, n) => poly(Array.from({ length: sides }, (_, i) => pol(cx, cy, r, off + (i * 360) / sides)), n);

// Heart with its tip pointing along angle d, centred at (x, y), size s.
const HEART = [[0, 0.9], [-0.3, 0.6], [-1, 0.2], [-1, -0.3], [-1, -0.8], [-0.45, -1.05], [0, -0.55],
  [0.45, -1.05], [1, -0.8], [1, -0.3], [1, 0.2], [0.3, 0.6], [0, 0.9]];
const heart = (x, y, s, d, n) => {
  const q = HEART.map(([hx, hy]) => P(...frame(x, y, d)(hy * s, hx * s)));
  return path(`M${q[0]}C${q[1]} ${q[2]} ${q[3]}C${q[4]} ${q[5]} ${q[6]}C${q[7]} ${q[8]} ${q[9]}C${q[10]} ${q[11]} ${q[12]}Z`, n);
};

// A tapering tube along a cubic Bézier, cut into bands that take turns through `colours`.
const ribbon = (q, w0, w1, bands, colours) => {
  const B = (s) => [0, 1].map((k) => (1 - s) ** 3 * q[0][k] + 3 * (1 - s) ** 2 * s * q[1][k] + 3 * (1 - s) * s * s * q[2][k] + s ** 3 * q[3][k]);
  const side = (s, sg) => {
    const [x, y] = B(s); const [x2, y2] = B(Math.min(s + 0.01, 1)); const [x0, y0] = B(Math.max(s - 0.01, 0));
    const d = Math.hypot(x2 - x0, y2 - y0); const w = w0 + (w1 - w0) * s;
    return [x - (sg * w * (y2 - y0)) / d, y + (sg * w * (x2 - x0)) / d];
  };
  return range(bands, (i) => {
    const ss = [0, 1, 2, 3].map((j) => (i + j / 3) / bands);
    return poly([...ss.map((s) => side(s, 1)), ...[...ss].reverse().map((s) => side(s, -1))], colours[i % colours.length]);
  });
};

// Polygon helpers: ellipse outline, signed area, point-in-polygon, convex clipping.
const ellPts = (cx, cy, rx, ry, n = 72) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i * 2 * Math.PI) / n), cy + ry * Math.sin((i * 2 * Math.PI) / n)]);
const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const inside = (p, x, y) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  }
  return c;
};
const clip = (subj, cp) => { // Sutherland-Hodgman; cp must be convex
  const o = area(cp) > 0 ? 1 : -1;
  let out = subj;
  cp.forEach((A, i) => {
    const B = cp[(i + 1) % cp.length];
    const side = (p) => o * ((B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]));
    const cut = (s, e) => { const t = side(s) / (side(s) - side(e)); return [s[0] + t * (e[0] - s[0]), s[1] + t * (e[1] - s[1])]; };
    const inp = out; out = [];
    inp.forEach((e, j) => {
      const s = inp[(j + inp.length - 1) % inp.length];
      if (side(e) >= 0) { if (side(s) < 0) out.push(cut(s, e)); out.push(e); } else if (side(s) >= 0) out.push(cut(s, e));
    });
  });
  return out;
};
const scaleAbout = (pts, ax, ay, k) => pts.map(([x, y]) => [ax + k * (x - ax), ay + k * (y - ay)]);

// One tile of a fish-scale pattern; flip=true turns it to bulge rightwards.
const scale = (cx, cy, r, flip, n) => {
  const m = (dx, dy) => (flip ? P(cx + dy, cy + dx) : P(cx + dx, cy + dy));
  const s = flip ? [1, 0, 0] : [0, 1, 1];
  return path(`M${m(-r, 0)}A${r} ${r} 0 0 ${s[0]} ${m(r, 0)}A${r} ${r} 0 0 ${s[1]} ${m(0, -r)}A${r} ${r} 0 0 ${s[2]} ${m(-r, 0)}Z`, n);
};
// Rows (or columns, when flipped) of whole scales wherever ok() holds; colours change line by line.
const scales = (x0, x1, y0, y1, r, flip, ok, colours) => {
  let out = '';
  for (let a = 0, A = x0; A <= x1; a++, A += flip ? r : 2 * r) {
    for (let b = 0, B = y0 + (a % 2 ? r : 0); B <= y1; b++, B += flip ? 2 * r : r) {
      const [cx, cy] = flip ? [A, B] : [B, A];
      const ext = [[cx - r, cy], [cx + r, cy], [cx, cy - r], [cx, cy + r]];
      if (ext.every(([x, y]) => ok(x, y))) out += scale(cx, cy, r, flip, colours[a % colours.length]);
    }
  }
  return out;
};
const MIRROR = (s) => `${s}<g transform="matrix(-1 0 0 1 400 0)">${s}</g>`;

/* ---------- Mandalas ---------- */
const C = 200;

// A little happy face for the middle of a mandala.
const face = (x, y, s) => eye(x - 7 * s, y - 4 * s, 3.6 * s) + eye(x + 7 * s, y - 4 * s, 3.6 * s)
  + path(`M${P(x - 9 * s, y + 5 * s)}Q${P(x, y + 15 * s)} ${P(x + 9 * s, y + 5 * s)}`, 'l');

const flowerMandala = [
  ring(16, 0, (a) => petal(C, C, 98, 188, a, 21, 8, true)),
  ring(16, 0, (a) => petal(C, C, 128, 176, a, 10, 1, true)),
  ring(16, 11.25, (a) => petal(C, C, 88, 150, a, 16, 7)),
  circ(C, C, 98, 4),
  ring(24, 0, (a) => petal(C, C, 58, 95, a, 8, 2, true)),
  circ(C, C, 58, 6),
  ring(12, 15, (a) => petal(C, C, 21, 55, a, 10, 5, true)),
  circ(C, C, 24, 3),
  face(C, C, 1.25),
].join('');

const starMandala = [
  ring(8, 22.5, (a) => kite(C, C, 84, 118, 158, a, 7, 6)),
  ring(8, 22.5, (a) => circ(...pol(C, C, 172, a), 9, 3)),
  ring(8, 0, (a) => kite(C, C, 70, 115, 188, a, 13, 7)),
  ring(8, 0, (a) => kite(C, C, 122, 140, 172, a, 5.5, 3)),
  ring(8, 0, (a) => circ(...pol(C, C, 98, a), 7, 2)),
  circ(C, C, 82, 5),
  ring(16, 0, (a, i) => tri(C, C, 58, 80, a, 11.25, i % 2 ? 6 : 8)),
  circ(C, C, 58, 7),
  poly(Array.from({ length: 16 }, (_, i) => pol(C, C, i % 2 ? 34 : 54, i * 22.5)), 2),
  ring(8, 22.5, (a) => circ(...pol(C, C, 46, a), 5.5, 1)),
  circ(C, C, 27, 3),
  poly(Array.from({ length: 12 }, (_, i) => pol(C, C, i % 2 ? 12 : 24, i * 30 - 90)), 5),
  circ(C, C, 8, 1),
].join('');

// A giggling sun: flame rays split down the middle, curly rays between them.
const flame = (a, sg, n) => {
  const q = (r, d) => P(...pol(C, C, r, a + d));
  const side = sg > 0 ? `C${q(128, 16)} ${q(158, 9)}` : `C${q(128, -12)} ${q(156, -9)}`;
  return path(`M${q(98, 0)}L${q(98, 12 * sg)}${side} ${q(190, 4)}C${q(150, -2)} ${q(130, 3)} ${q(98, 0)}Z`, n);
};
const sunMandala = [
  ring(12, 15, (a) => petal(C, C, 98, 152, a, 9, 1, true)),
  ring(12, 0, (a) => flame(a, -1, 2) + flame(a, 1, 3)),
  ring(24, 0, (a) => circ(...pol(C, C, 100, a), 13, 1)),
  circ(C, C, 100, 2),
  ring(16, 0, (a) => circ(...pol(C, C, 87, a), 8.5, 1)),
  circ(C, C, 74, 3),
  ell(172, 180, 17, 21, 'w'), ell(228, 180, 17, 21, 'w'),
  eye(175, 185, 8), eye(225, 185, 8),
  path('M155 157Q170 144 188 154M212 154Q230 144 245 157', 'l'),
  circ(146, 215, 12, 8), circ(254, 215, 12, 8),
  path('M160 214Q200 228 240 214Q232 260 200 260Q168 260 160 214Z', 9),
  path('M178 250Q198 232 222 250Q214 270 200 270Q184 268 178 250Z', 8),
  path('M200 250V262', 'l'),
].join('');

const heartMandala = [
  ring(8, 0, (a) => heart(...pol(C, C, 142, a), 42, a + 180, 1)),
  ring(8, 0, (a) => heart(...pol(C, C, 146, a), 22, a + 180, 8)),
  ring(8, 22.5, (a) => heart(...pol(C, C, 162, a), 16, a, 7)),
  ring(8, 22.5, (a) => circ(...pol(C, C, 118, a), 7, 3)),
  circ(C, C, 96, 5),
  ring(16, 0, (a, i) => petal(C, C, 60, 94, a, 9, i % 2 ? 7 : 8)),
  circ(C, C, 60, 3),
  ring(8, 22.5, (a) => heart(...pol(C, C, 43, a), 11, a, 1)),
  circ(C, C, 27, 8),
  heart(C, 201, 19, 90, 1),
].join('');

// Chunky arms: two pairs of fat rounded branches on each, a diamond joint and a round tip.
const snowArm = (a) => {
  const f = frame(C, C, a);
  return [[82, 56, 13], [132, 38, 11]].map(([u, len, w]) => [-52, 52]
    .map((d) => petal(...f(u, 0), 0, len, a + d, w, 5, true)).join('')).join('')
    + poly([f(36, 12), f(164, 9), f(164, -9), f(36, -12)], 6)
    + [82, 132].map((u) => poly([f(u - 17, 0), f(u, 14), f(u + 17, 0), f(u, -14)], 7)).join('')
    + circ(...f(171, 0), 13, 5);
};
const snowflake = '<g transform="translate(200 200) scale(0.97) translate(-200 -200)">' + [
  ring(6, -90, snowArm),
  ring(6, -60, (a) => petal(C, C, 40, 102, a, 14, 8, true) + circ(...pol(C, C, 126, a), 10, 5)),
  ngon(C, C, 54, 6, -90, 5),
  circ(183, 188, 11, 'w'), circ(217, 188, 11, 'w'), eye(184, 190, 6), eye(216, 190, 6),
  circ(170, 211, 9, 8), circ(230, 211, 9, 8),
  path('M184 214Q200 230 216 214', 'l'),
].join('') + '</g>';

/* ---------- Pattern animals ---------- */

// Butterfly: right wings built in polar form around an anchor, then mirrored.
const wing = (ax, ay, R, t0, t1, k, n = 36) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  const r = R * k * Math.pow(Math.sin(Math.PI * t), 0.6) * (1 + 0.12 * Math.sin(2 * Math.PI * t));
  return pol(ax, ay, r, t0 + (t1 - t0) * t);
});
const wingArt = (ax, ay, R, t0, t1, nd, nm, np, c) => {
  const rr = (t) => R * Math.pow(Math.sin(Math.PI * t), 0.6) * (1 + 0.12 * Math.sin(2 * Math.PI * t));
  const at = (t, k) => pol(ax, ay, rr(t) * k, t0 + (t1 - t0) * t);
  const dots = (count, k, f, n) => range(count, (i) => { const t = 0.2 + (0.66 * (i + 0.5)) / count; return circ(...at(t, k), rr(t) * f, n); });
  return poly(wing(ax, ay, R, t0, t1, 1), c[0]) + dots(nd, 0.89, 0.055, c[1])
    + poly(wing(ax, ay, R, t0, t1, 0.78), c[2]) + dots(nm, 0.64, 0.07, c[3])
    + poly(wing(ax, ay, R, t0, t1, 0.5), c[4])
    + range(np, (i) => { const t = 0.3 + (0.4 * i) / Math.max(np - 1, 1); return petal(ax, ay, 14, rr(t) * 0.42, t0 + (t1 - t0) * t, rr(t) * 0.05, c[5], true); });
};
const butterfly = MIRROR(wingArt(204, 206, 150, 12, 92, 6, 4, 2, [6, 5, 4, 3, 7, 8]) + wingArt(204, 188, 178, -82, 8, 7, 5, 3, [7, 3, 8, 2, 5, 1]))
  + range(5, (i) => ell(C, 302 - i * 18, 9 + i * 1.5, 14, i % 2 ? 3 : 2))
  + ell(C, 208, 15, 24, 9)
  + MIRROR(path('M210 126Q212 92 232 74Q246 64 248 78', 'l') + circ(248, 82, 8, 1))
  + circ(C, 151, 34, 2)
  + MIRROR(circ(213, 141, 11, 'w')) + eye(190, 143, 5.5) + eye(210, 143, 5.5)
  + path('M181 160Q200 168 219 160Q214 180 200 180Q186 180 181 160Z', 1)
  + path('M200 196L178 184V208ZM200 196L222 184V208Z', 1) + circ(C, 196, 7, 3);

// Night owl: nightcap, one wink, folded wings with nested feathers and a scaled belly.
const belly = ellPts(200, 280, 74, 62);
const star = (x, y, r) => poly(Array.from({ length: 10 }, (_, i) => pol(x, y, i % 2 ? r * 0.48 : r, i * 36 - 90)), 3);
const owl = path('M62 24C40 30 28 48 30 66C34 94 66 106 88 90C62 90 50 72 50 56C50 44 54 32 62 24Z', 3)
  + star(352, 150, 17) + star(40, 150, 13) + star(358, 36, 13)
  + path('M-20 344Q100 330 200 342T420 334V372Q300 366 200 378T-20 374Z', 9)
  + petal(64, 366, 0, 42, 150, 15, 4) + petal(336, 366, 0, 42, 30, 15, 4) + petal(352, 338, 0, 44, -50, 13, 4)
  + MIRROR(poly([[110, 140], [84, 56], [170, 100]], 9) + poly([[112, 122], [97, 76], [144, 104]], 8))
  + ell(C, 216, 118, 134, 9)
  + MIRROR([1, 0.74, 0.5, 0.28].map((k, i) => petal(118, 338, 0, 176 * k, -99, 36 * k, [7, 6, 5, 3][i], true)).join(''))
  + MIRROR(circ(150, 160, 50, 2) + ring(10, 18, (a) => circ(...pol(150, 160, 43.5, a), 6, 3)))
  + circ(150, 160, 36, 'w') + circ(250, 160, 36, 9)
  + circ(150, 160, 23, 5) + eye(154, 162, 13)
  + path('M224 160Q250 188 276 160', 'l') + path('M230 170L224 180M250 175V187M270 170L276 180', 'l')
  + poly([[184, 190], [216, 190], [200, 224]], 2)
  + ell(C, 280, 74, 62, 3)
  + scales(232, 340, 100, 300, 14, false, (x, y) => inside(belly, x, y), [2, 8, 1, 2, 8, 1, 2, 8])
  + MIRROR(range(3, (i) => ell(160 + i * 13, 346, 6.5, 12, 2)))
  + '<g transform="translate(0 -13)">' + path('M140 108C152 62 206 40 260 50C296 58 318 82 326 112L300 120C292 98 282 90 262 88L258 108Q200 90 140 108Z', 6)
  + path('M182 58C194 72 198 84 198 98L228 100C228 80 220 62 206 50Z', 5)
  + path('M136 106Q200 82 262 106L258 124Q200 102 140 124Z', 1)
  + circ(314, 128, 18, 8) + '</g>';

// Fish in a diving mask and snorkel: parametric body, gill-cut head, scale tiles, fan fins.
const fishBody = (() => {
  const h = (u) => 95 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.75) + 18 * u;
  const n = 30;
  const top = Array.from({ length: n + 1 }, (_, i) => [60 + 240 * (i / n), 200 - h(i / n)]);
  const bot = Array.from({ length: n - 1 }, (_, i) => { const u = (n - 1 - i) / n; return [60 + 240 * u, 200 + 0.9 * h(u)]; });
  return [...top, ...bot];
})();
const gill = ellPts(40, 200, 96, 96);
const fan = (x, y, a0, a1, count, R, colours) => range(count, (i) => {
  const a = a0 + ((a1 - a0) * i) / count; const b = a0 + ((a1 - a0) * (i + 1)) / count;
  return path(`M${P(x, y)}L${P(...pol(x, y, R, a))}Q${P(...pol(x, y, R * 1.18, (a + b) / 2))} ${P(...pol(x, y, R, b))}Z`, colours[i % colours.length]);
});
const weed = (x, h, n) => path(`M${x - 9} 420C${x - 24} ${400 - h / 2} ${x + 10} ${390 - h / 2} ${x - 4} ${390 - h}C${x + 30} ${400 - h / 2} ${x} ${400 - h / 3} ${x + 12} 420Z`, n);
const fish = path('M-20 372Q60 346 150 366T300 362T420 356V420H-20Z', 3)
  + weed(326, 96, 4) + weed(364, 66, 4)
  + star(232, 380, 17) + ell(130, 386, 17, 10, 10) + ell(300, 388, 13, 8, 10)
  + fan(282, 200, -42, 42, 4, 92, [1, 2]) + fan(185, 160, -150, -40, 4, 82, [2, 1]) + fan(205, 240, 50, 120, 2, 72, [1, 2])
  + poly(fishBody, 6) + poly(clip(fishBody, gill), 2)
  + scales(142, 296, 92, 308, 14, true, (x, y) => inside(fishBody, x, y) && (x - 40) ** 2 + (y - 200) ** 2 > 98 ** 2 && Math.hypot(x - 170, y - 252) > 30, [5, 4, 3, 8, 7])
  + petal(150, 236, 0, 56, 32, 14, 1, true)
  + path('M122 164L142 158L146 176L124 184Z', 9)
  + circ(102, 172, 30, 1) + circ(102, 172, 21, 5) + circ(101, 173, 13, 'w') + eye(99, 175, 8)
  + path('M86 162Q94 154 104 154', 'l')
  + path('M84 214Q104 226 124 212Q118 244 100 242Q88 238 84 214Z', 8)
  + path('M92 214H54V104H34V220Q34 234 48 234H92Z', 3)
  + path('M30 88H58V106H30Z', 1) + ell(88, 224, 8, 15, 10)
  + circ(48, 66, 11, 5) + circ(70, 44, 9, 5) + circ(50, 22, 7.5, 5);

// Elephant showering a mouse who is ready with an umbrella.
const leg = (x, y, n) => path(`M${x} ${y}Q${x + 4} ${y + 50} ${x - 3} 346Q${x - 4} 358 ${x + 8} 358H${x + 36}Q${x + 48} 358 ${x + 45} 344Q${x + 38} ${y + 50} ${x + 44} ${y}Z`, n)
  + path(`M${x - 1} 320Q${x + 21} 330 ${x + 43} 320L${x + 44} 336Q${x + 21} 346 ${x - 2} 336Z`, 1)
  + range(3, (i) => ell(x + 8 + i * 14, 351, 5.5, 6, 'w'));
const drop = (x, y, a) => petal(x, y, 0, 27, a, 10, 5, true);
const eBody = ellPts(152, 232, 108, 80);
const elephant = path('M-20 352Q90 336 200 350T420 344V420H-20Z', 4)
  + path('M48 210Q18 236 22 274', 'l') + petal(22, 270, 0, 30, 100, 9, 9, true)
  + leg(94, 270, 10) + leg(212, 270, 10) + leg(50, 250, 10) + leg(166, 260, 10)
  + poly(eBody, 10)
  + '<g transform="translate(-14 0)">'
  + path('M92 164Q150 142 212 164L218 258Q152 280 86 258Z', 1)
  + path('M90 182Q150 162 214 182L215 204Q152 186 89 204Z', 3)
  + range(5, (i) => circ(108 + i * 22, 186 - [0, 5, 6, 5, 0][i], 7, 6))
  + range(5, (i) => poly([[108 + i * 22, 206], [118 + i * 22, 224], [108 + i * 22, 242], [98 + i * 22, 224]], i % 2 ? 2 : 4))
  + range(8, (i) => circ(96 + i * 16, 266 + [-6, -1, 2, 4, 4, 2, -1, -6][i], 8, 3))
  + '</g>'
  // head and trunk in one outline: the trunk leaves below the eye and curls up well clear of the face
  + path('M214 176C214 136 246 114 282 114C318 114 337 138 339 172C340 190 346 200 355 197C366 192 362 164 355 128L384 121C393 158 399 202 382 226C364 249 336 247 318 236C306 248 290 252 272 250C238 248 214 218 214 176Z', 10)
  + ell(369, 124, 15, 9, 8)
  + path('M366 194Q376 190 387 193M364 172Q373 168 384 171M361 150Q369 146 379 149', 'l')
  + circ(294, 162, 14, 'w') + eye(297, 164, 7.5) + path('M280 144Q294 134 310 144', 'l')
  + circ(304, 198, 11, 8)
  + path('M312 234Q318 274 364 270Q342 258 338 238Z', 'w')
  + path('M298 220Q312 232 328 226', 'l')
  + path('M250 140C224 122 190 146 192 184C194 222 218 250 242 244C264 236 254 208 258 188C270 168 266 148 250 140Z', 10)
  + path('M243 157C228 148 208 162 208 186C210 208 222 228 237 224C248 217 242 202 243 188C250 176 252 163 243 157Z', 8)
  // umbrella and mouse
  + '<g transform="translate(-14 0)">'
  + path('M140 76V150Q140 160 150 156', 'l')
  + path('M140 34C102 36 76 58 72 86Q90 74 106 86Q106 56 140 34Z', 1)
  + path('M140 34C122 46 108 62 106 86Q123 74 140 86Z', 3)
  + path('M140 34C158 46 172 62 174 86Q157 74 140 86Z', 6)
  + path('M140 34C178 36 204 58 208 86Q190 74 174 86Q174 56 140 34Z', 4)
  + path('M178 148Q204 152 200 128', 'l')
  + path('M144 162C140 128 154 116 164 116C178 118 186 134 184 162Z', 9)
  + circ(146, 100, 14, 9) + circ(184, 100, 14, 9) + circ(146, 100, 7, 8) + circ(184, 100, 7, 8)
  + circ(165, 114, 20, 9) + circ(158, 109, 6.5, 'w') + circ(172, 109, 6.5, 'w') + eye(158.5, 110, 3.6) + eye(171.5, 110, 3.6) + circ(165, 121, 4, 'k')
  + path('M157 126Q165 134 173 126M148 118L132 115M149 124L134 128M182 118L198 115M181 124L196 128', 'l')
  + '</g>'
  + drop(357, 98, 246) + drop(328, 66, 218) + drop(290, 44, 190) + drop(246, 40, 160);

// Turtle (top view) in a party hat: flippers, banded shell rim and clipped hexagon plates.
const shellIn = ellPts(200, 215, 96, 116);
const hexes = (() => {
  let out = ''; let inner = ''; const R = 32;
  for (let c = -4; c <= 4; c++) {
    for (let r = -5; r <= 5; r++) {
      const x = 200 + c * 1.5 * R; const y = 215 + (r + (c % 2 ? 0.5 : 0)) * Math.sqrt(3) * R;
      const hx = Array.from({ length: 6 }, (_, i) => pol(x, y, R, i * 60));
      const cp = clip(hx, shellIn);
      if (cp.length < 3 || Math.abs(area(cp)) < 110) continue;
      out += poly(cp, [4, 9, 3][(((c % 3) + 3) % 3)]);
      if (hx.every(([px, py]) => inside(shellIn, px, py))) inner += ngon(x, y, R * 0.55, 6, 0, c ? 2 : 1);
    }
  }
  return out + inner;
})();
const turtle = circ(48, 60, 15, 5) + circ(78, 30, 10, 5) + circ(344, 372, 12, 5) + circ(52, 372, 9, 5)
  + '<g transform="translate(200 400) scale(0.8) translate(-200 -400)">'
  + MIRROR(petal(118, 150, 0, 92, -145, 26, 4, true) + petal(118, 150, 40, 84, -145, 13, 3, true)
    + petal(124, 296, 0, 70, 140, 20, 4, true) + petal(124, 296, 32, 64, 140, 10, 3, true))
  + poly([[188, 346], [212, 346], [200, 380]], 4)
  + '<g transform="translate(0 -34)">' + ell(C, 66, 44, 50, 4)
  + circ(183, 56, 13, 'w') + circ(217, 56, 13, 'w') + eye(186, 58, 6.5) + eye(214, 58, 6.5)
  + circ(166, 80, 8, 8) + circ(234, 80, 8, 8)
  + path('M180 80Q200 90 220 80Q214 100 200 100Q186 100 180 80Z', 9)
  + path('M190 94Q200 88 210 94Q211 108 200 108Q189 108 190 94Z', 8)
  + path('M200 93V101', 'l')
  + path('M166 36L207 -40L234 36Q200 18 166 36Z', 7)
  + path('M178 14L188 -5Q203 -6 217 -12L224 8Q201 6 178 14Z', 3)
  + circ(207, -42, 10, 1) + '</g>'
  + ring(24, -97.5, (a, i) => {
    const [o1, o2, i1, i2] = [[118, 140, a], [118, 140, a + 15], [96, 116, a], [96, 116, a + 15]]
      .map(([rx, ry, t]) => [200 + rx * Math.cos(rad(t)), 215 + ry * Math.sin(rad(t))]);
    return path(`M${P(...o1)}A118 140 0 0 1 ${P(...o2)}L${P(...i2)}A96 116 0 0 0 ${P(...i1)}Z`, i % 2 ? 2 : 6);
  })
  + hexes + '</g>';

// Sitting cat: one wink, tongue out, and patterned patches all over.
const catBib = ellPts(200, 262, 44, 62);
const cat = path('M-20 344Q200 326 420 344V420H-20Z', 9)
  + ell(200, 362, 170, 26, 1) + ell(200, 362, 140, 17, 3)
  + ribbon([[282, 334], [372, 360], [396, 226], [322, 214]], 22, 12, 9, [2, 6])
  + circ(322, 214, 13, 3)
  + path('M152 186C108 222 92 300 106 344Q110 358 130 358H270Q290 358 294 344C308 300 292 222 248 186Z', 2)
  + MIRROR(path('M126 252C92 276 90 346 134 354C166 344 164 278 126 252Z', 7)
    + circ(127, 314, 22, 3) + ring(6, 0, (a) => circ(...pol(127, 314, 12, a), 5.5, 6)))
  + ell(200, 262, 46, 64, 7)
  + scales(218, 288, 130, 280, 13, false, (x, y) => y > 224 && inside(catBib, x, y), [8, 5, 3, 8, 5, 3, 8, 5])
  + MIRROR(path('M160 290Q158 320 160 340Q148 344 148 354Q148 364 166 364H184Q196 364 196 350L194 290Z', 2)
    + path('M161 304Q177 312 194 304V318Q177 326 160 318Z', 6) + path('M159 328Q177 336 195 328V342Q177 350 160 342Z', 6)
    + path('M160 364V354M172 364V352M184 364V354', 'l'))
  + MIRROR(path('M112 122L106 22Q108 14 116 20L180 68Z', 2) + poly([[120, 98], [116, 40], [162, 70]], 8))
  + path('M200 52C262 52 304 92 306 138C314 148 312 154 298 156C284 196 244 212 200 212C156 212 116 196 102 156C88 154 86 148 94 138C96 92 138 52 200 52Z', 2)
  + petal(C, 112, 0, 56, -90, 11, 7, true) + petal(176, 110, 0, 42, -112, 9, 6, true) + petal(224, 110, 0, 42, -68, 9, 6, true)
  + circ(C, 118, 8, 3)
  + MIRROR(path('M100 118Q122 122 134 134Q116 138 97 132Z', 6))
  + ell(163, 134, 22, 24, 'w') + circ(165, 136, 15, 4) + eye(166, 137, 9)
  + path('M214 136Q237 114 260 136', 'l')
  + MIRROR(circ(128, 168, 14, 8))
  + ell(185, 171, 19, 15, 'w') + ell(215, 171, 19, 15, 'w')
  + path('M188 184Q200 190 212 184Q214 210 200 210Q186 210 188 184Z', 8) + path('M200 186V200', 'l')
  + path('M189 158Q200 152 211 158Q208 170 200 170Q192 170 189 158Z', 1)
  + MIRROR(path('M172 170L96 176M173 178L104 196M174 164L98 158', 'l'))
  + path('M150 204Q200 226 250 204L254 219Q200 244 146 219Z', 1)
  + circ(C, 235, 14, 3) + path('M189 235H211M200 235V246', 'l') + circ(C, 235, 3.5, 'k')
  + circ(58, 326, 30, 5) + path('M34 308Q62 316 82 342M30 326Q52 334 64 354M50 298Q76 304 88 320M84 346Q96 362 130 370', 'l');

// Long-neck dinosaur with a bird friend on its head and a leafy snack.
const dBody = ellPts(172, 262, 100, 64);
const dLeg = (x, y, n) => path(`M${x} ${y}Q${x + 3} ${y + 40} ${x - 4} 356Q${x - 5} 366 ${x + 8} 366H${x + 34}Q${x + 46} 366 ${x + 43} 354Q${x + 37} ${y + 40} ${x + 40} ${y}Z`, n)
  + range(3, (i) => ell(x + 7 + i * 13, 360, 5.5, 6, 3));
const dinosaur = circ(62, 70, 26, 3)
  + path('M62 34V16M62 106V124M26 70H12M98 70H116M37 45L25 33M87 45L99 33M37 95L25 107M87 95L99 107', 'l')
  + path('M362 224C352 214 344 198 357 193C353 176 372 168 379 181C393 175 398 197 385 202C393 213 385 224 378 224Z', 10)
  + path('M312 362L356 230H388L432 362Z', 9)
  + path('M356 230H388L396 255Q388 271 381 255Q372 288 364 256Q356 272 347 256Z', 1)
  + path('M250 362V340Q340 286 420 322V362Z', 5)
  + path('M-20 344Q100 326 210 346T420 336V420H-20Z', 4)
  + dLeg(132, 280, 4) + dLeg(231, 270, 4)
  + ribbon([[86, 262], [50, 268], [62, 338], [8, 300]], 30, 5, 6, [4, 3])
  + [[104, 222, -122], [132, 207, -105], [163, 199, -92], [194, 201, -80], [224, 204, -72], [258, 188, -140], [276, 154, -170], [277, 122, -178]]
    .map(([x, y, a], i) => petal(x, y, -8, 30, a, 15, i % 2 ? 1 : 2, true)).join('')
  // one silhouette for body and neck, so the neck grows out of the back
  + path('M72 262C72 224 116 198 172 198C206 198 232 206 252 192C278 172 270 136 278 94L324 98C316 138 332 180 318 214C306 244 280 240 272 264C270 300 228 326 172 326C116 326 72 298 72 262Z', 4)
  + path('M324 98C316 138 332 180 318 214C306 244 280 240 272 264C270 236 296 220 300 196C306 164 296 132 298 98Z', 3)
  + [[288, 148, 9], [281, 182, 11], [261, 214, 11]].map(([x, y, r]) => circ(x, y, r, 8)).join('')
  + dLeg(84, 270, 4) + dLeg(187, 276, 4)
  + [[128, 248, 25], [186, 236, 22]].map(([x, y, r]) => ngon(x, y, r, 6, 0, 7) + ngon(x, y, r * 0.55, 6, 0, 8)).join('')
  + [[156, 220, 10], [96, 262, 9], [220, 220, 9], [156, 268, 9]].map(([x, y, r]) => circ(x, y, r, 3)).join('')
  + path('M84 288Q172 270 262 284Q232 324 172 326Q112 324 84 288Z', 3)
  + range(7, (i) => circ(112 + i * 20, 298 + [2, -1, -2, -3, -2, -1, 2][i], 8, i % 2 ? 6 : 2))
  + path('M276 92C278 58 318 52 340 70C352 80 388 82 388 108C388 134 356 138 332 134C300 140 274 122 276 92Z', 4)
  + circ(308, 88, 13, 'w') + eye(310, 86, 6.5) + path('M294 70Q308 62 322 72', 'l')
  + circ(373, 98, 3, 'k') + circ(306, 116, 10, 8)
  + petal(358, 118, 0, 42, 58, 12, 4) + path('M358 118L376 146', 'l')
  + path('M322 112Q346 130 376 114', 'l')
  // bird
  + petal(286, 40, 0, 38, 195, 11, 1) + ell(304, 40, 22, 19, 6) + petal(298, 42, 0, 26, 160, 9, 5, true)
  + circ(312, 34, 7, 'w') + eye(313, 34, 3.6) + poly([[324, 34], [346, 42], [324, 48]], 2)
  + path('M298 59V66M312 58V66', 'l') + path('M300 22Q298 10 308 8M302 22Q310 12 318 16', 'l');

export default [
  { title: 'Flower Mandala', art: flowerMandala },
  { title: 'Star Mandala', rev: 2, art: starMandala },
  { title: 'Sun Mandala', rev: 2, art: sunMandala },
  { title: 'Heart Mandala', rev: 2, art: heartMandala },
  { title: 'Snowflake', rev: 2, art: snowflake },
  { title: 'Pattern Butterfly', rev: 2, art: butterfly },
  { title: 'Pattern Owl', rev: 2, art: owl },
  { title: 'Pattern Fish', art: fish },
  { title: 'Pattern Elephant', rev: 2, art: elephant },
  { title: 'Pattern Turtle', rev: 2, art: turtle },
  { title: 'Pattern Cat', rev: 2, art: cat },
  { title: 'Pattern Dinosaur', rev: 2, art: dinosaur },
];
