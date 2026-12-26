// Food colouring pages for toddlers: silly snacks with big chunky parts.
// eye(): white eye with a googly pupil. eyes(): a pair, gap either side of x. wink(): a closed happy eye.
const eye = (x, y, r = 11) =>
  `<circle class="w" cx="${x}" cy="${y}" r="${r + 6}"/><circle class="k eye" cx="${x}" cy="${y}" r="${r - 4}"/>`;
const eyes = (x, y, gap = 30, r = 11) => eye(x - gap, y, r) + eye(x + gap, y, r);
const wink = (x, y) => `<path class="l" d="M${x - 14} ${y + 4}q14 -18 28 0"/>`;
const smile = (x, y, w = 30) => `<path class="l" d="M${x - w} ${y}q${w} ${w} ${w * 2} 0"/>`;
// grin(): wide open mouth, flat on top.
const grin = (x, y, w = 34) => `<path class="k" d="M${x - w} ${y}H${x + w}C${x + w} ${y + w * 1.25} ${x - w} ${y + w * 1.25} ${x - w} ${y}Z"/>`;
// tongue(): smile with the tongue poking out underneath.
const tongue = (x, y) =>
  `<path class="l" d="M${x - 14} ${y + 13}C${x - 16} ${y + 46} ${x + 18} ${y + 46} ${x + 16} ${y + 13}M${x + 1} ${y + 18}v12"/>${smile(x, y, 32)}`;
const hill = (n) => `<path data-n="${n}" d="M-20 336Q200 296 420 336V420H-20Z"/>`;
const plate = (n, y = 330) => `<ellipse data-n="${n}" cx="200" cy="${y}" rx="170" ry="42"/>`;
// seed(): small black teardrop (strawberry and watermelon seeds).
const seed = (x, y) => `<path class="k" d="M${x} ${y - 10}C${x + 8} ${y - 1} ${x + 8} ${y + 8} ${x} ${y + 8}C${x - 8} ${y + 8} ${x - 8} ${y - 1} ${x} ${y - 10}Z"/>`;
// swirl(): lollipop candy as 4 curved pinwheel stripes, alternating two colours.
const swirl = (cx, cy, R, a, b) => [0, 90, 180, 270].map((deg, i) =>
  `<path data-n="${i % 2 ? b : a}" d="M${cx} ${cy}Q${cx + R * 0.55} ${cy - R * 0.5} ${cx + R} ${cy}A${R} ${R} 0 0 1 ${cx} ${cy + R}Q${cx + R * 0.5} ${cy + R * 0.55} ${cx} ${cy}Z" transform="rotate(${deg} ${cx} ${cy})"/>`).join('');

// A worm pops out of a hole in the apple to say hello.
const apple = hill(4)
  + '<path data-n="9" d="M188 124C186 90 190 66 202 46L232 56C218 76 214 98 214 124Z"/>'
  + '<path data-n="4" d="M216 82C240 34 310 30 340 54C312 108 250 112 216 82Z"/>'
  + '<path data-n="1" d="M196 122C160 84 62 98 58 194C54 278 114 352 160 350C178 350 186 340 198 340C210 340 220 350 238 350C290 348 340 276 334 190C328 100 234 86 196 122Z"/>'
  + eyes(158, 190, 30, 13) + smile(158, 232, 32)
  + '<ellipse class="k" cx="264" cy="286" rx="42" ry="18"/>'
  + '<path data-n="8" d="M240 284C244 256 228 240 230 212C232 162 308 162 308 214C308 244 288 256 288 284Q264 300 240 284Z"/>'
  + eyes(269, 206, 14, 7) + smile(269, 232, 13);

// A peeled banana, surprised that its coat fell down.
const banana = hill(4)
  + '<path data-n="3" d="M134 252C126 160 146 70 214 40C272 62 276 170 262 252Z"/>'
  + '<path class="k" d="M200 46C202 32 226 28 232 42C224 52 208 54 200 46Z"/>'
  + eyes(203, 128, 28, 12) + '<ellipse class="k" cx="203" cy="180" rx="17" ry="21"/>'
  + '<path data-n="3" d="M140 230C96 190 40 204 30 280C66 262 96 280 116 318C136 340 160 320 168 290Z"/>'
  + '<path data-n="3" d="M256 230C300 190 356 204 370 280C334 262 304 280 284 318C264 340 240 320 232 290Z"/>'
  + '<path data-n="3" d="M134 232Q200 270 262 232C268 300 244 352 200 360C156 352 128 300 134 232Z"/>'
  + '<path class="l" d="M200 268Q194 310 200 338"/>';

// A strawberry off for a run in blue sneakers.
const strawberry = hill(4)
  + '<path class="k" d="M150 284L136 342Q150 352 166 346L180 302Z"/><path class="k" d="M250 284L268 340Q254 350 238 344L220 302Z"/>'
  + '<path data-n="6" d="M150 332C110 326 74 342 80 362C90 378 150 372 164 362C172 348 164 334 150 332Z"/>'
  + '<path data-n="6" d="M254 328C294 322 332 338 324 360C312 376 254 368 240 358C232 344 240 330 254 328Z"/>'
  + '<path data-n="1" d="M200 92C262 74 338 110 326 180C314 250 250 326 214 330Q200 336 186 330C150 326 86 250 74 180C62 110 138 74 200 92Z"/>'
  + '<path data-n="4" d="M186 80C180 56 184 36 196 22L226 34C214 48 212 62 216 80C250 56 300 64 322 100C292 98 272 108 270 140C248 112 232 118 222 148C206 122 190 122 176 148C168 118 150 112 130 140C128 108 108 98 80 100C102 64 152 56 186 80Z"/>'
  + eyes(200, 188, 34, 13) + grin(200, 222, 38)
  + seed(116, 172) + seed(286, 172) + seed(132, 228) + seed(268, 228) + seed(164, 292) + seed(236, 292);

// A carrot in round glasses, popping up out of the soil.
const carrot =
  '<path data-n="4" d="M190 126C150 130 96 108 100 74C104 52 134 58 142 68C130 34 158 14 178 30C196 46 204 90 210 126Z"/>'
  + '<path data-n="4" d="M196 126C200 80 214 30 240 24C268 20 268 50 260 60C290 48 312 66 300 90C282 118 236 130 196 126Z"/>'
  + '<path data-n="2" d="M200 112C262 108 300 130 294 176C286 244 248 320 222 356Q200 380 178 356C152 320 114 244 106 176C100 130 138 108 200 112Z"/>'
  + '<circle class="l" cx="164" cy="178" r="30"/><circle class="l" cx="236" cy="178" r="30"/><path class="l" d="M194 174q6 -8 12 0"/>'
  + eyes(200, 180, 36, 11) + grin(200, 226, 28)
  + '<path data-n="9" d="M-20 352C50 334 100 330 138 318C166 338 234 338 262 318C300 330 350 334 420 352V420H-20Z"/>';

// A very posh pear with a monocle and a big moustache.
const pear = hill(4)
  + '<path data-n="9" d="M184 84C182 54 188 28 202 8L242 26C224 40 218 62 218 84Z"/>'
  + '<path data-n="4" d="M214 56C236 20 300 14 328 38C300 80 244 88 214 56Z"/>'
  + '<path data-n="3" d="M200 68C150 68 138 120 132 160C124 190 70 214 70 272C70 332 130 356 200 356C270 356 330 332 330 272C330 214 276 190 268 160C262 120 250 68 200 68Z"/>'
  + eyes(200, 178, 30, 11) + '<circle class="l" cx="230" cy="178" r="25"/><path class="l" d="M254 186Q286 230 268 276"/>'
  + '<path class="k" d="M200 224C180 204 156 214 146 232C138 244 122 240 120 228C106 260 140 276 166 264C182 256 192 244 200 244C208 244 218 256 234 264C260 276 294 260 280 228C278 240 262 244 254 232C244 214 220 204 200 224Z"/>'
  + smile(200, 284, 24);

// Two giggling cherry friends, cheek to cheek.
const cherries = plate(5, 340)
  + '<path class="l" d="M140 216Q146 120 204 62M260 216Q254 120 204 62"/>'
  + '<path data-n="4" d="M204 62C226 16 300 8 336 34C308 86 240 94 204 62Z"/>'
  + '<path data-n="1" d="M140 214C168 190 222 208 220 270C218 326 178 350 136 346C94 342 58 312 60 266C62 210 114 190 140 214Z"/>'
  + '<path data-n="1" d="M260 214C286 190 338 210 340 266C342 312 306 342 264 346C222 350 182 326 180 270C178 208 232 190 260 214Z"/>'
  + eyes(129, 252, 24, 10) + tongue(129, 280) + wink(236, 252) + eye(288, 252, 10) + grin(262, 278, 28);

// A happy wedge of watermelon with a bite out of its side.
const watermelon = plate(5, 334)
  + '<path data-n="4" d="M46 264Q200 318 354 264C368 300 336 326 322 332C250 374 150 374 78 332C64 326 32 300 46 264Z"/>'
  + '<path data-n="1" d="M182 46Q200 24 218 46L261 108C236 118 240 148 266 150C264 178 290 188 307 175L354 264Q200 318 46 264Z"/>'
  + eyes(178, 162, 32, 13) + grin(180, 198, 40)
  + seed(186, 92) + seed(114, 228) + seed(286, 228) + seed(98, 260) + seed(302, 260) + seed(200, 268);

// A chick hatching with its shell still on its head, snug in a round twig nest.
const egg =
  '<path data-n="3" d="M108 280C88 160 134 88 200 88C266 88 312 160 292 280Z"/>'
  + '<path data-n="5" d="M126 132C126 60 160 24 204 24C250 24 282 62 280 134L250 108L226 136L200 108L174 136L150 110Z" transform="rotate(-9 200 90)"/>'
  + eyes(200, 164, 34, 12)
  + '<path data-n="2" d="M170 190Q200 180 230 190Q222 220 200 232Q178 220 170 190Z"/><path class="l" d="M172 194q28 14 56 0"/>'
  + '<path data-n="5" d="M80 220L122 250L160 218L200 252L240 218L278 250L320 220C324 298 276 348 200 348C124 348 76 298 80 220Z"/>'
  + '<path data-n="9" d="M38 302C38 284 66 284 80 292C130 318 270 318 320 292C334 284 362 284 362 302C356 356 292 386 200 386C108 386 44 356 38 302Z"/>'
  + '<path class="l" d="M22 318Q90 362 190 352M378 316Q304 368 212 356M82 368Q180 318 300 350M62 292L32 270M48 281L50 262M338 292L370 272M354 282L374 286"/>';

// A worried cookie that someone has already tasted, with its milk on the table.
const cookie = '<path data-n="9" d="M-20 262H420V420H-20Z"/>'
  + '<ellipse data-n="6" cx="172" cy="330" rx="154" ry="42"/>'
  + '<path data-n="2" transform="translate(-30 0)" d="M236 76C214 104 238 134 266 128C260 162 296 184 326 168C342 250 290 334 196 334C110 334 50 280 50 202C50 122 112 68 190 68C206 68 222 71 236 76Z"/>'
  + '<path class="k" d="M64 144Q66 130 80 128L98 132Q110 140 104 154L94 166Q80 170 70 162Z'
  + 'M132 98Q140 86 158 92L168 106Q166 118 150 116L134 112Q128 106 132 98Z'
  + 'M58 232Q68 222 82 230L92 244Q90 256 76 258L60 254Q52 242 58 232Z'
  + 'M242 256Q244 242 260 242L276 250Q278 264 264 270L248 270Z'
  + 'M140 298Q148 288 164 292L174 304Q170 318 156 316L142 312Z"/>'
  + eyes(158, 172, 34, 13) + '<path class="l" d="M124 232q11 -16 23 0t23 0t23 0"/>'
  + '<path data-n="5" d="M314 168H390L378 292Q352 308 326 292Z"/><path class="l" d="M320 200q32 12 64 0"/>';

const lollipop =
  '<rect data-n="3" x="182" y="200" width="36" height="180" rx="16"/>'
  + swirl(200, 136, 122, 1, 8)
  + '<circle data-n="3" cx="200" cy="136" r="70"/>'
  + eyes(200, 114, 26, 11) + tongue(200, 138)
  + '<path data-n="6" d="M200 302C170 260 108 264 108 302C108 342 170 344 200 302Z"/>'
  + '<path data-n="6" d="M200 302C230 260 292 264 292 302C292 342 230 344 200 302Z"/>'
  + '<circle data-n="1" cx="200" cy="302" r="25"/>';

// A giggling pizza slice with pepperoni cheeks.
const pizza =
  '<path data-n="3" d="M50 104Q200 66 350 104Q290 250 214 366Q200 384 186 366Q110 250 50 104Z"/>'
  + '<path data-n="2" d="M30 78C130 18 270 18 370 78C388 96 376 130 348 122C250 74 150 74 52 122C24 130 12 96 30 78Z"/>'
  + '<circle data-n="1" cx="112" cy="138" r="27"/><circle data-n="1" cx="290" cy="134" r="27"/><circle data-n="1" cx="212" cy="314" r="25"/>'
  + '<path data-n="4" d="M146 282C144 250 180 236 224 250C212 280 178 298 146 282Z"/><path class="l" d="M158 275Q178 262 200 260"/>'
  + eyes(196, 160, 36, 13) + grin(196, 190, 42);

// An ice-cream cone busting its best dance moves.
// One raised arm with a mitten and thumb; the other side is its mirror image.
const arm = (flip) => `<path data-n="6" ${flip ? 'transform="matrix(-1 0 0 1 400 0)" ' : ''}d="M164 224C136 226 112 222 100 208C90 198 84 190 84 182C94 168 96 150 90 136C82 116 62 112 50 122C42 128 40 138 42 146C32 134 18 142 22 158C26 172 36 182 46 188C52 224 92 264 164 260Z"/>`
  + `<path class="l" ${flip ? 'transform="matrix(-1 0 0 1 400 0)" ' : ''}d="M46 188Q66 192 84 182"/>`;
const iceCream =
  arm(false) + arm(true)
  + '<path class="k" d="M172 288C172 318 158 334 130 344L144 370C182 362 204 340 204 310Z"/>'
  + '<path class="k" d="M218 290C234 312 250 318 280 320L276 350C240 352 208 338 198 312Z"/>'
  + '<path data-n="6" d="M140 340C112 334 80 348 86 372C96 392 144 382 154 368C158 352 152 342 140 340Z"/>'
  + '<path data-n="6" d="M276 322C300 304 334 308 338 328C338 352 298 362 278 354C266 346 266 332 276 322Z"/>'
  + '<path data-n="2" d="M128 196H272L212 340Q202 356 192 340Z"/>'
  + '<path class="l" d="M148 232L222 316M194 214L246 264M252 232L178 316M206 214L154 264"/>'
  + '<path data-n="8" d="M112 186C92 160 104 126 134 122C128 74 162 48 200 48C242 48 276 76 268 122C298 126 308 162 288 186C294 214 262 224 244 206C232 228 206 228 196 208C180 230 150 224 146 204C130 220 106 210 112 186Z"/>'
  + '<circle data-n="1" cx="216" cy="44" r="28"/><path class="l" d="M222 18q10 -16 28 -14"/>'
  + eyes(200, 118, 32, 12) + grin(200, 148, 32)
  + '<path class="k" d="M44 76a11 9 0 1 0 14 8V44l22 8V36L50 26V76ZM332 66a11 9 0 1 0 14 8V34l22 8V26l-30 -10V66Z"/>';

export default [
  { title: 'Apple', art: apple },
  { title: 'Banana', art: banana },
  { title: 'Strawberry', art: strawberry },
  { title: 'Carrot', art: carrot },
  { title: 'Pear', art: pear },
  { title: 'Cherries', art: cherries },
  { title: 'Watermelon', art: watermelon },
  { title: 'Egg', art: egg },
  { title: 'Cookie', rev: 2, art: cookie },
  { title: 'Lollipop', art: lollipop },
  { title: 'Smiley Pizza', art: pizza },
  { title: 'Dancing Ice Cream', art: iceCream },
];
