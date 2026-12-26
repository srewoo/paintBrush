// Toy colouring pages for toddlers: Ball, Star, Heart, Balloon, Teddy Bear, Blocks, Kite, Drum, Rubber Duck, Rattle, Silly Robot, Jack-in-the-Box.
const r = (n) => Math.round(n * 10) / 10;
// Helpers: n is the colour-by-number key (data-n).
const P = (n, d) => `<path data-n="${n}" d="${d}"/>`;
const C = (n, cx, cy, rad) => `<circle data-n="${n}" cx="${cx}" cy="${cy}" r="${rad}"/>`;
const L = (d) => `<path class="l" d="${d}"/>`;
const white = (x, y, rad) => `<circle class="w" cx="${x}" cy="${y}" r="${rad}"/>`;
const pupil = (x, y, rad) => `<circle class="k eye" cx="${x}" cy="${y}" r="${rad}"/>`;
// eye(): white of radius rad with a smaller pupil on top.
const eye = (x, y, rad = 19) => white(x, y, rad) + pupil(x, y, Math.round(rad * 0.38));
const eyes = (x, y, gap = 26, rad = 19) => eye(x - gap, y, rad) + eye(x + gap, y, rad);
const wink = (x, y) => L(`M${x - 14} ${y + 3}q14 -18 28 0`);
const ground = (n = 4, y = 350) => P(n, `M-20 ${y}Q200 ${y - 34} 420 ${y}V420H-20Z`);
const cloud = (n, x, y) => P(n, `M${x} ${y}c-26 0 -26 -38 4 -38c0 -34 50 -40 58 -12c32 -12 46 50 8 50Z`);
// softStar(): one closed 5-point star outline with rounded tips (k = how far the rounding reaches along each edge).
const softStar = (cx, cy, R, ri, k = 0.2) => {
  const v = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? ri : R;
    return [cx + d * Math.cos(a), cy + d * Math.sin(a)];
  });
  const lerp = (a, b, t) => `${r(a[0] + (b[0] - a[0]) * t)} ${r(a[1] + (b[1] - a[1]) * t)}`;
  return v.map((p, i) => {
    const prev = v[(i + 9) % 10], next = v[(i + 1) % 10];
    return `${i ? 'L' : 'M'}${lerp(p, prev, k)}Q${r(p[0])} ${r(p[1])} ${lerp(p, next, k)}`;
  }).join('') + 'Z';
};
const heartD = (cx, cy, s) => {
  const p = (dx, dy) => `${r(cx + dx * s)} ${r(cy + dy * s)}`;
  return `M${p(0, 120)}C${p(-60, 85)} ${p(-145, 20)} ${p(-135, -50)}C${p(-128, -120)} ${p(-30, -125)} ${p(0, -62)}C${p(30, -125)} ${p(128, -120)} ${p(135, -50)}C${p(145, 20)} ${p(60, 85)} ${p(0, 120)}Z`;
};

// A bouncing beach ball laughing out loud.
const ball = ground(4, 368)
  + P(1, 'M200 50C105 50 55 120 55 195C55 270 105 340 200 340C140 300 112 250 112 195C112 130 140 80 200 50Z')
  + P(6, 'M200 50C295 50 345 120 345 195C345 270 295 340 200 340C260 300 288 250 288 195C288 130 260 80 200 50Z')
  + P(3, 'M200 50C260 80 288 130 288 195C288 250 260 300 200 340C140 300 112 250 112 195C112 130 140 80 200 50Z')
  + `<ellipse data-n="1" cx="200" cy="55" rx="36" ry="22"/>`
  + eyes(200, 150, 30)
  + P(1, 'M140 200Q200 214 260 200Q252 282 200 282Q148 282 140 200Z')
  + L('M168 270q4 -28 32 -24q28 -4 32 24')
  + L('M38 120q-20 25 -22 55M362 120q20 25 22 55');

// A winking party star with its tongue out.
const star = ground(4, 368)
  + P(3, softStar(200, 222, 150, 84))
  + `<g transform="rotate(7 200 88)">${P(7, 'M164 100L200 34L236 100Q200 116 164 100Z')}${C(8, 200, 34, 22)}</g>`
  + eye(168, 208) + wink(234, 208)
  + P(8, 'M188 258Q184 310 213 308Q244 304 232 251Q212 266 188 258Z')
  + L('M211 266v24')
  + L('M152 241Q200 278 252 238');

// A heart in big boots, arms wide for a hug.
const heart = ground(4, 362)
  + P(8, 'M140 188C112 192 82 204 64 220C66 200 40 198 40 220C20 224 10 248 24 264C38 280 62 272 66 256C84 242 108 236 140 236Z')
  + P(8, 'M260 188C288 192 318 204 336 220C334 200 360 198 360 220C380 224 390 248 376 264C362 280 338 272 334 256C316 242 292 236 260 236Z')
  + P(1, heartD(200, 190, 0.9))
  + P(6, 'M150 264H184L180 328C192 340 190 365 172 365H112C98 340 130 326 154 326Z')
  + P(6, 'M250 264H216L220 328C208 340 210 365 228 365H288C302 340 270 326 246 326Z')
  + L('M154 326q13 -5 26 2M246 326q-13 -5 -26 2')
  + eyes(200, 155, 36)
  + P(8, 'M155 190Q200 202 245 190Q238 250 200 250Q162 250 155 190Z')
  + P(8, heartD(62, 52, 0.3))
  + P(8, heartD(338, 52, 0.3));

// A round little mouse holding up a very big balloon.
const balloon = ground(4, 368)
  + P(1, 'M304 12C345 12 372 42 372 80C372 118 340 144 312 148L322 162Q304 170 286 162L296 148C268 144 236 118 236 80C236 42 263 12 304 12Z')
  + L('M260 66q6 -28 32 -36')
  + P(8, 'M196 320C232 340 268 354 292 340C314 328 314 302 342 296C358 296 356 312 344 314C330 320 334 342 312 358C282 380 232 374 192 348Z')
  + P(10, 'M188 262C236 262 270 236 290 196C284 174 298 166 312 168C330 168 338 186 326 206C308 268 260 312 196 314Z')
  + L('M304 164Q316 176 310 190M296 192q14 10 30 4')
  + P(10, 'M120 254C102 288 100 318 112 340L108 358C88 360 88 380 108 380H140C154 380 156 368 150 354Q160 358 170 354C164 368 166 380 180 380H212C232 380 232 360 212 358L208 340C220 318 218 288 200 254Z')
  + P(10, 'M128 264C100 272 78 296 72 320C66 344 96 354 104 332C108 318 118 308 132 302Z')
  + P(10, 'M103 187C92 196 88 208 90 220C94 254 124 272 160 272C196 272 226 254 230 220C232 208 228 196 217 187C248 190 266 168 262 144C258 116 226 104 202 118C190 126 184 140 186 155Q160 148 134 155C136 140 130 126 118 118C94 104 62 116 58 144C54 168 72 190 103 187Z')
  + C(8, 96, 147, 20) + C(8, 224, 147, 20)
  + eyes(160, 201, 26, 17)
  + `<ellipse class="k" cx="160" cy="227" rx="13" ry="10"/>`
  + L('M136 242q24 22 48 0')
  + L('M112 230l-48 -10M112 244l-46 8M208 230l44 -10M208 244l42 8');

// Teddy wearing a bucket for a hat.
const teddy = ground(4, 360)
  + P(9, 'M150 205C105 215 62 250 58 290C55 318 85 322 112 295C105 330 92 335 90 360Q200 395 310 360C308 335 295 330 288 295C315 322 345 318 342 290C338 250 295 215 250 205Z')
  + C(9, 112, 105, 36) + C(9, 288, 105, 36)
  + C(9, 200, 152, 90)
  + `<ellipse data-n="2" cx="200" cy="188" rx="50" ry="38"/>`
  + eyes(200, 130, 34, 17)
  + `<ellipse class="k" cx="200" cy="170" rx="15" ry="10"/>`
  + L('M200 180v12M176 194q24 18 48 0')
  + P(1, 'M168 24Q200 10 232 24L246 74Q200 90 154 74Z')
  + L('M161 52Q200 66 239 52')
  + C(2, 125, 350, 36) + C(2, 275, 350, 36)
  + `<ellipse data-n="2" cx="200" cy="286" rx="44" ry="50"/>`
  + L('M200 292v.1');

// A wobbly tower of giggling blocks.
const block = (n, x, y, w, rot, inner) => `<g transform="rotate(${rot} ${x + w / 2} ${y + w / 2})"><rect data-n="${n}" x="${x}" y="${y}" width="${w}" height="${w}" rx="18"/>${inner}</g>`;
const blocks = ground(4, 360)
  + block(1, 48, 212, 146, -3, eyes(121, 260, 28) + P(3, 'M82 290Q121 300 160 290Q154 338 121 338Q88 338 82 290Z'))
  + block(6, 206, 212, 146, 3, eye(251, 265) + wink(307, 265) + L('M245 308q34 26 68 0') + P(1, 'M262 318Q258 362 292 361Q322 356 307 312Q288 328 262 318Z'))
  + block(3, 122, 56, 140, -15, eyes(192, 105, 28) + `<ellipse data-n="1" cx="192" cy="155" rx="25" ry="28"/>`)
  + L('M80 80q-22 20 -24 46M305 55q28 14 34 44M62 56q-30 24 -36 62');

// A kite with its tongue flapping in the wind.
const bow = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})">${P(7, `M${x} ${y}L${x - 25} ${y - 23}Q${x - 34} ${y} ${x - 25} ${y + 23}L${x} ${y}L${x + 25} ${y - 23}Q${x + 34} ${y} ${x + 25} ${y + 23}Z`)}</g>`;
const kite = cloud(5, 30, 90) + cloud(5, 290, 284)
  + L('M175 289C166 328 188 348 230 348C265 348 285 334 320 336Q352 338 374 318')
  + `<g transform="rotate(12 205 150)">${P(1, 'M205 14L336 130L205 292L74 130Z')}${P(3, 'M205 52L296 134L205 250L114 134Z')}`
  + eyes(205, 122, 28)
  + P(1, 'M190 170Q186 222 214 220Q242 214 232 166Q212 180 190 170Z')
  + L('M212 180v22')
  + L('M160 154Q206 192 254 152') + '</g>'
  + bow(230, 348, 0) + bow(319, 336, -6);

// A drum getting bonked and loving it.
const stick = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})">${P(9, `M${x - 11} ${y + 45}C${x - 38} ${y + 30} ${x - 30} ${y - 16} ${x} ${y - 16}C${x + 30} ${y - 16} ${x + 38} ${y + 30} ${x + 11} ${y + 45}V${y + 130}Q${x} ${y + 145} ${x - 11} ${y + 130}Z`)}</g>`;
const drum = ground(4, 362)
  + P(1, 'M68 168V322C68 372 332 372 332 322V168Z')
  + P(3, 'M68 312C90 352 310 352 332 312V332C310 380 90 380 68 332Z')
  + `<ellipse data-n="3" cx="200" cy="168" rx="132" ry="46"/>`
  + eyes(200, 240, 38)
  + P(9, 'M158 270Q200 284 242 270Q236 322 200 322Q164 322 158 270Z')
  + L('M82 215l20 60l22 -62M276 213l22 62l20 -60')
  + stick(84, 45, -52) + stick(316, 45, 52);

// A rubber duck in a shower cap, mid-quack.
const duck = C(5, 48, 66, 30) + C(5, 92, 146, 24)
  + P(3, 'M40 196C68 226 118 236 176 222C158 204 148 180 148 152C148 102 188 68 236 68C286 68 322 104 322 152C322 186 308 208 290 222C336 234 358 262 356 296C352 346 290 368 200 368C106 368 40 320 40 196Z')
  + P(2, 'M310 140C345 132 386 148 386 166C386 186 346 200 310 190Q298 165 310 140Z')
  + L('M312 168Q345 176 382 166')
  + P(8, 'M150 102C140 50 185 26 235 26C285 26 330 50 320 102q-17 22 -34 0q-17 22 -34 0q-17 22 -34 0q-17 22 -34 0q-17 22 -34 0Z')
  + L('M153 86Q235 70 317 86')
  + eye(262, 136, 22)
  + P(3, 'M108 264Q170 240 238 268Q228 318 170 314Q122 310 108 264Z')
  + P(5, 'M-20 330Q22 305 62 330T146 330T230 330T314 330T398 330T482 330V420H-20Z');

// A dizzy rattle shaking itself silly.
const rattle = `<g transform="rotate(18 200 200)">`
  + P(6, 'M174 210H226V330H174Z')
  + C(3, 200, 345, 40)
  + `<circle class="l" cx="200" cy="345" r="15"/>`
  + C(8, 200, 122, 108)
  + P(3, 'M97 154Q200 198 303 154Q292 192 264 210Q200 232 136 210Q108 192 97 154Z')
  + `<ellipse data-n="6" cx="200" cy="238" rx="54" ry="22"/>`
  + eye(170, 92) + eye(230, 92)
  + L('M145 62q18 -16 40 -8M215 54q22 -8 40 8')
  + P(1, 'M182 141Q176 196 212 194Q244 190 232 135Q210 150 182 141Z')
  + L('M208 152v22')
  + L('M148 122Q200 166 254 120')
  + `</g>`
  + L('M55 80q-28 34 -20 78M85 102q-14 20 -10 42M355 195q22 30 12 72M325 208q10 18 6 36');

// A silly robot with a wobbly antenna and odd-sized eyes.
const robot = ground(4, 368)
  + L('M200 80l-22 -12l34 -14l-24 -16')
  + C(1, 188, 36, 27)
  + P(10, 'M112 232C60 232 40 250 40 292C10 300 14 352 44 346L40 322L62 320L68 344C96 340 90 296 70 290C72 272 84 264 112 264Z')
  + P(10, 'M288 252C316 252 326 232 328 200C300 186 308 146 334 150L336 176L358 174L362 148C392 156 388 198 360 202C360 260 336 286 288 284Z')
  + P(6, 'M110 218H290V350H305Q318 350 318 378H222V350H178V378H82Q82 350 95 350H110Z')
  + C(1, 84, 147, 27) + C(1, 316, 112, 27)
  + `<rect data-n="10" x="93" y="72" width="214" height="162" rx="30"/>`
  + white(155, 124, 31) + white(250, 120, 23)
  + pupil(160, 130, 13) + pupil(246, 116, 9)
  + P(1, 'M128 165Q200 178 272 165Q262 220 200 220Q138 220 128 165Z')
  + `<path class="w" d="M160 170L190 172V194H160ZM210 172L240 170V194H210Z"/>`
  + C(1, 200, 285, 32)
  + L('M200 285l16 -16');

// A bear popping out of its box on a spring.
const jack = P(1, 'M90 272L72 172Q70 160 82 160H318Q330 160 328 172L310 272Z')
  + L('M92 182H308')
  + P(3, 'M176 172H224C250 180 250 200 224 207C250 214 250 232 224 239C250 246 250 264 224 272H176C150 264 150 246 176 239C150 232 150 214 176 207C150 200 150 180 176 172Z')
  + L('M178 209L222 205M178 241L222 237')
  + C(9, 134, 68, 32) + C(9, 266, 68, 32)
  + C(9, 200, 114, 76)
  + `<ellipse data-n="3" cx="200" cy="144" rx="45" ry="33"/>`
  + eyes(200, 92, 30, 17)
  + `<ellipse class="k" cx="200" cy="130" rx="14" ry="10"/>`
  + L('M166 148Q200 186 234 148')
  + P(1, 'M168 46L200 12L232 46Q200 62 168 46Z')
  + L('M308 320H350V292')
  + C(1, 352, 282, 24)
  + `<rect data-n="6" x="90" y="262" width="220" height="115" rx="12"/>`
  + P(3, softStar(200, 322, 46, 23))
  + L('M62 45l-24 -20M58 90H28M340 40l24 -20M345 95h32');

export default [
  { title: 'Ball', rev: 2, art: ball },
  { title: 'Star', rev: 2, art: star },
  { title: 'Heart', rev: 2, art: heart },
  { title: 'Balloon', rev: 2, art: balloon },
  { title: 'Teddy Bear', rev: 2, art: teddy },
  { title: 'Blocks', rev: 2, art: blocks },
  { title: 'Kite', rev: 2, art: kite },
  { title: 'Drum', rev: 2, art: drum },
  { title: 'Rubber Duck', rev: 2, art: duck },
  { title: 'Rattle', rev: 2, art: rattle },
  { title: 'Silly Robot', rev: 2, art: robot },
  { title: 'Jack-in-the-Box', rev: 2, art: jack },
];
