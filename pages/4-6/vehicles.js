const cloud = (x, y, s = 1) =>
  `<path data-n="5" transform="translate(${x} ${y}) scale(${s})" d="M0 30 C-6 14 8 6 20 12 C22 -6 50 -10 60 6 C72 -4 94 4 90 18 C104 22 100 34 86 34 H10 C4 34 1 33 0 30 Z"/>`;
const eye = (x, y, r = 4, white = 10) =>
  `<circle class="w" cx="${x}" cy="${y}" r="${white}"/><circle class="k eye" cx="${x}" cy="${y}" r="${r}"/>`;
const eyes = (x, y, dx = 12, r = 4) => eye(x - dx, y, r) + eye(x + dx, y, r);
const wheel = (x, y, r, hub = 3) =>
  `<circle data-n="10" cx="${x}" cy="${y}" r="${r}"/><circle data-n="${hub}" cx="${x}" cy="${y}" r="${Math.round(r * .45)}"/>`;
const road = `<path data-n="10" d="M-20 322 H420 V420 H-20 Z"/>
<rect data-n="3" x="30" y="362" width="66" height="16" rx="8"/><rect data-n="3" x="170" y="362" width="66" height="16" rx="8"/><rect data-n="3" x="310" y="362" width="66" height="16" rx="8"/>`;
const star = (x, y) =>
  `<polygon data-n="3" transform="translate(${x} ${y})" points="0,-19 5.3,-7 18,-6 8.5,3 11,16 0,9 -11,16 -8.5,3 -18,-6 -5.3,-7"/>`;

export default [
  { title: 'Car', rev: 2, art: `<path data-n="4" d="M-20 250 Q60 196 150 244 Q270 188 420 232 V324 H-20 Z"/>
<rect data-n="10" x="346" y="100" width="14" height="140" rx="5"/>
<path data-n="3" d="M353 44 L388 82 L353 120 L318 82 Z"/><path class="l" d="M338 90 Q346 62 368 76 M357 68 L370 77 L372 62"/>
${road}
<path data-n="9" d="M42 198 Q42 184 58 184 H104 Q118 184 118 198 V235 H42 Z"/>
<path class="l" d="M66 184 Q66 168 80 168 Q94 168 94 184 M80 186 V234"/>
<path data-n="9" d="M222 122 C228 88 270 82 276 106 C278 126 266 138 252 138 Z"/>
<path data-n="2" d="M172 162 C172 126 198 110 228 110 C258 110 274 130 276 148 C298 146 312 162 306 180 C300 198 282 202 264 200 C256 228 238 242 214 242 C186 242 170 212 172 162 Z"/>
<path data-n="1" d="M250 194 C250 218 260 226 272 220 C282 214 278 200 272 188 Z"/><path class="l" d="M262 198 L266 212"/>
<path class="l" d="M240 180 Q262 202 292 182"/><ellipse class="k" cx="297" cy="160" rx="12" ry="9"/>
<path data-n="9" d="M198 124 C172 118 152 140 148 176 C146 198 170 202 180 186 C186 164 196 148 212 136 C212 128 206 126 198 124 Z"/>
${eye(227, 146, 4, 11)}${eye(256, 146, 4, 11)}
<path data-n="1" d="M36 295 V250 Q36 228 62 226 L150 222 Q168 242 206 242 H236 L250 214 H272 L292 240 Q366 242 370 278 V295 Q370 308 354 308 H52 Q36 308 36 295 Z"/>
<circle data-n="3" cx="346" cy="268" r="13"/>
<path class="l" d="M150 252 V300 M168 262 H188 M10 250 H28 M10 275 H26 M12 300 H30"/>
${wheel(104, 306, 36)}${wheel(298, 306, 36)}` },

  { title: 'Bus', rev: 2, art: `<rect data-n="10" x="78" y="70" width="14" height="70" rx="5"/><circle data-n="5" cx="85" cy="52" r="36"/>
<path class="k" d="M67 40 Q67 34 73 34 H97 Q103 34 103 40 V62 H67 Z M72 41 V50 H98 V41 Z"/><circle class="k" cx="75" cy="64" r="5"/><circle class="k" cx="95" cy="64" r="5"/>
${road}
<path transform="translate(0 8)" data-n="2" d="M258 140 C258 105 262 85 262 70 C240 68 236 48 252 36 C262 24 288 22 300 30 C330 34 356 44 354 60 C352 76 326 78 306 74 C300 100 302 120 306 140 Z"/>
<path transform="translate(0 8)" data-n="9" d="M268 31 L262 8 Q272 0 280 10 L280 27 Z"/><path transform="translate(0 8)" data-n="9" d="M289 27 L292 7 Q303 2 306 13 L299 30 Z"/>
<circle transform="translate(0 8)" data-n="9" cx="283" cy="102" r="10"/><circle transform="translate(0 8)" class="k" cx="342" cy="55" r="4"/>${eye(284, 54, 5, 12)}<path transform="translate(0 8)" class="l" d="M312 62 Q326 70 342 64"/>
<path data-n="3" d="M24 160 Q24 130 56 130 H336 Q368 130 372 164 L380 232 V290 Q380 302 366 302 H38 Q24 302 24 290 Z"/>
<rect data-n="5" x="44" y="148" width="78" height="80" rx="12"/><rect data-n="5" x="134" y="148" width="78" height="80" rx="12"/><rect data-n="5" x="224" y="148" width="78" height="80" rx="12"/>
<path data-n="5" d="M314 148 H346 Q356 150 358 164 L364 228 H314 Z"/>
<path data-n="9" d="M56 228 C50 200 56 190 62 188 C54 168 76 160 83 178 C87 180 91 180 95 178 C102 160 122 168 112 188 C120 196 118 214 110 228 Z"/>
${eyes(84, 179, 17, 3)}<path class="l" d="M66 204 Q84 220 104 204"/>
<path data-n="8" d="M148 228 C142 208 146 196 152 188 L150 164 L168 176 H182 L198 164 L194 188 C204 200 204 216 198 228 Z"/>
<ellipse data-n="2" cx="174" cy="208" rx="14" ry="10"/><circle class="k" cx="169" cy="208" r="2.5"/><circle class="k" cx="179" cy="208" r="2.5"/>${eyes(174, 190, 12, 3)}
<path data-n="2" d="M238 228 C232 208 238 196 242 190 L240 164 L256 176 H270 L286 164 L284 190 C292 200 292 216 286 228 Z"/>
${eyes(263, 193, 12, 3)}<circle class="k" cx="263" cy="205" r="4"/><path class="l" d="M253 213 q5 6 10 0 q5 6 10 0 M232 205 H248 M278 205 H294"/>
<rect data-n="10" x="20" y="256" width="364" height="18" rx="9"/><circle data-n="2" cx="364" cy="243" r="10"/>
${wheel(102, 306, 36)}${wheel(292, 306, 36)}` },

  { title: 'Train', rev: 2, art: `<rect data-n="10" x="16" y="96" width="14" height="260"/>
<rect data-n="10" x="10" y="38" width="38" height="70" rx="12"/><circle data-n="1" cx="29" cy="57" r="11"/><circle data-n="3" cx="29" cy="88" r="11"/>
<circle data-n="10" cx="100" cy="86" r="18"/><circle data-n="10" cx="140" cy="54" r="26"/><circle data-n="10" cx="200" cy="40" r="32"/>
<path data-n="9" d="M-20 342 Q90 322 200 338 Q310 322 420 340 V420 H-20 Z"/>
<rect data-n="10" x="-20" y="350" width="440" height="18"/>
<path data-n="1" d="M66 180 L60 138 L46 116 H116 L102 138 L96 180 Z"/>
<path data-n="3" d="M122 180 Q122 144 148 144 Q174 144 174 180 Z"/>
<path data-n="6" d="M74 172 H214 V280 H74 Q38 280 38 226 Q38 172 74 172 Z"/>
<rect data-n="6" x="204" y="112" width="152" height="168" rx="8"/>
<path data-n="1" d="M188 118 Q190 86 280 86 Q370 86 372 118 Z"/>
<rect data-n="3" x="226" y="134" width="108" height="100" rx="14"/>
<path data-n="8" d="M242 234 C232 200 240 186 246 178 L238 150 L262 166 H298 L322 150 L314 178 C326 196 326 218 316 234 Z"/>
<path data-n="6" d="M254 168 Q254 146 280 146 Q306 146 306 168 Z"/><path class="l" d="M248 168 H312"/>
<ellipse data-n="8" cx="280" cy="210" rx="18" ry="13"/><circle class="k" cx="273" cy="210" r="3.5"/><circle class="k" cx="287" cy="210" r="3.5"/>${eyes(280, 186, 19, 4)}
<path class="l" d="M264 226 Q280 236 296 226"/>
${eye(73, 214, 6, 14)}${eye(117, 214, 6, 14)}<path class="l" d="M68 238 Q95 270 124 238 M140 174 V278 M172 174 V278"/>
<rect data-n="1" x="34" y="272" width="336" height="24" rx="8"/>
<path data-n="10" d="M54 294 L18 346 H88 V294 Z"/>
${wheel(132, 320, 29)}${wheel(204, 320, 29)}${wheel(310, 310, 39)}
<path class="l" d="M132 320 H310"/>` },

  { title: 'Airplane', rev: 2, art: `${cloud(96, 18, .9)}${cloud(286, 310, .9)}
<path data-n="10" d="M-20 372 H420 V420 H-20 Z"/>
<rect data-n="3" x="110" y="379" width="66" height="14" rx="7"/><rect data-n="3" x="250" y="379" width="66" height="14" rx="7"/>
<path data-n="1" d="M30 314 H62 L68 374 H24 Z"/><rect data-n="5" x="20" y="286" width="52" height="30" rx="4"/><path data-n="1" d="M14 290 Q46 254 78 290 Z"/>
<path data-n="2" d="M60 214 L34 112 Q34 98 50 98 H68 Q80 100 86 110 L130 204 Z"/>
<path class="k" d="M166 214 C160 180 172 166 182 154 C168 66 256 66 242 154 C252 166 264 180 258 214 Z"/>
<path class="w" d="M212 112 C204 96 182 102 184 128 C186 150 198 164 212 164 C226 164 238 150 240 128 C242 102 220 96 212 112 Z"/>
${eye(199, 126, 4, 11)}${eye(225, 126, 4, 11)}
<path data-n="2" d="M197 144 Q212 135 227 144 Q221 161 212 161 Q203 161 197 144 Z"/>
<path data-n="1" d="M182 170 C164 174 150 160 128 166 L140 178 L126 192 C148 196 164 184 182 188 Z"/>
<path data-n="1" d="M180 164 Q212 178 244 164 L249 180 Q212 196 175 180 Z"/>
<path data-n="5" d="M264 202 L270 146 Q300 150 310 202 Z"/>
<path data-n="4" d="M50 214 C50 196 72 196 100 198 H300 C350 198 376 216 376 240 C376 268 340 290 290 290 H190 C130 288 74 262 50 214 Z"/>
<rect data-n="3" x="152" y="194" width="124" height="19" rx="9.5"/>
<circle data-n="5" cx="120" cy="240" r="13"/><circle data-n="5" cx="152" cy="244" r="13"/>
<path data-n="2" d="M54 220 H112 L90 248 Q74 256 52 246 Z"/>
<path data-n="2" d="M180 244 H280 L218 342 Q198 358 174 342 Z"/>
<ellipse data-n="10" cx="376" cy="240" rx="11" ry="54"/><circle data-n="3" cx="374" cy="240" r="14"/>` },

  { title: 'Rocket', art: `<circle data-n="10" cx="62" cy="72" r="42"/><circle data-n="10" cx="46" cy="50" r="10"/>
<path class="l" d="M68 76 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M40 90 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0"/>
${star(336, 46)}${star(48, 196)}${star(356, 190)}${star(70, 355)}
<circle data-n="2" cx="338" cy="320" r="32"/><path data-n="3" d="M306 312 C270 322 278 344 340 338 C398 330 400 308 370 310 C380 318 364 326 338 328 C304 330 296 322 306 312 Z"/>
<path data-n="1" d="M140 222 Q92 246 90 330 Q118 298 150 298 Z"/><path data-n="1" d="M260 222 Q308 246 310 330 Q282 298 250 298 Z"/>
<path data-n="2" d="M160 312 Q150 346 180 358 Q184 376 200 388 Q216 376 220 358 Q250 346 240 312 Z"/>
<path data-n="3" d="M178 312 Q174 338 200 362 Q226 338 222 312 Z"/>
<path data-n="10" d="M200 14 C262 56 278 140 264 240 L250 302 H150 L136 240 C122 140 138 56 200 14 Z"/>
<path data-n="1" d="M200 14 C228 33 245 58 256 88 Q200 104 144 88 C155 58 172 33 200 14 Z"/>
<circle data-n="5" cx="200" cy="172" r="60"/>
<circle data-n="9" cx="159" cy="166" r="16"/><circle data-n="9" cx="241" cy="166" r="16"/>
<path data-n="9" d="M200 124 C246 124 246 188 232 202 C218 224 182 224 168 202 C154 188 154 124 200 124 Z"/>
<path data-n="2" d="M200 150 C212 136 236 146 228 168 C242 188 226 214 200 214 C174 214 158 188 172 168 C164 146 188 136 200 150 Z"/>
${eyes(200, 164, 15, 4)}<circle class="k" cx="194" cy="182" r="2.5"/><circle class="k" cx="206" cy="182" r="2.5"/>
<path class="l" d="M180 192 Q200 214 220 192"/>
<rect data-n="10" x="162" y="300" width="76" height="16" rx="8"/>
<path data-n="3" d="M288 112 Q310 150 360 138 L370 122 Q360 118 356 124 Q324 132 302 104 Z"/><path class="l" d="M300 118 Q320 142 354 134"/>` },

  { title: 'Fire Truck', rev: 2, art: `<path data-n="7" d="M-20 66 H98 V324 H-20 Z"/><path data-n="10" d="M-20 44 H108 V68 H-20 Z"/>
<rect data-n="5" x="14" y="86" width="28" height="34" rx="4"/><rect data-n="5" x="58" y="86" width="28" height="34" rx="4"/>
${road}
<path data-n="2" d="M20 190 Q20 180 32 180 H246 V296 H20 Z"/>
<path data-n="2" d="M246 130 H330 Q348 130 354 148 L378 220 V296 H246 Z"/>
<rect data-n="3" x="292" y="104" width="38" height="28" rx="12"/><path class="l" d="M283 104 L274 92 M311 96 V82 M339 104 L348 92"/>
<rect data-n="5" x="258" y="144" width="92" height="84" rx="14"/>
<path data-n="10" d="M278 228 C270 202 272 172 290 162 C302 154 326 156 334 170 C346 190 342 212 336 228 Z"/>
<path data-n="9" d="M282 166 C262 160 256 194 270 206 C282 204 284 184 290 172 Z"/><path data-n="9" d="M330 164 C350 158 356 192 342 204 C330 202 328 182 322 170 Z"/>
<circle class="k" cx="322" cy="214" r="5"/><circle class="k" cx="296" cy="212" r="4"/><ellipse class="k" cx="308" cy="196" rx="8" ry="6"/>${eyes(308, 180, 11, 4)}
<path class="l" d="M296 210 Q309 222 322 208"/>
<path data-n="3" d="M20 158 L226 84 L236 110 L30 184 Z"/><path class="l" d="M52 147 L62 173 M84 135 L94 161 M116 124 L126 150 M148 112 L158 138"/>
<path data-n="9" d="M192 80 C214 84 228 72 222 54 C216 34 238 26 245 41 C258 68 236 104 190 100 Z"/>
<path data-n="9" d="M150 66 C122 70 110 112 126 124 Q138 132 156 118 L198 100 C212 90 204 70 188 66 Z"/>
<g transform="translate(168 50) scale(.86) translate(-188 -66)"><path data-n="9" d="M166 94 C154 84 156 66 164 60 L160 32 L180 46 H196 L216 32 L212 60 C224 72 222 94 204 100 Q184 106 166 94 Z"/>
${eyes(188, 64, 13, 4)}<circle class="k" cx="188" cy="76" r="4"/><path class="l" d="M178 84 q5 6 10 0 q5 6 10 0 M150 74 H170 M206 74 H226"/></g>
<ellipse data-n="9" cx="128" cy="120" rx="13" ry="9"/><path class="l" d="M123 123 V128 M131 123 V128"/>
<path data-n="9" d="M147 82 C142 94 141 104 140 114 Q138 126 151 125 Q164 124 162 112 L166 84 Z"/>
<path data-n="9" d="M174 84 L177 101 Q178 114 190 111 Q202 106 196 96 L190 78 Z"/>
<path class="l" d="M147 117 V125 M155 116 V124 M183 104 L185 112 M191 101 L194 108"/>
<rect data-n="10" x="42" y="204" width="80" height="62" rx="10"/>
<circle data-n="3" cx="184" cy="232" r="38"/><circle data-n="10" cx="184" cy="232" r="16"/><path class="l" d="M184 206 a26 26 0 1 1 -26 26"/>
<rect data-n="10" x="12" y="278" width="376" height="20" rx="10"/><circle data-n="3" cx="361" cy="252" r="11"/>
${wheel(90, 312, 36)}${wheel(306, 312, 36)}` },

  { title: 'Tractor', rev: 2, art: `<path data-n="1" d="M-20 176 L32 128 L76 174 V300 H-20 Z"/><circle data-n="3" cx="30" cy="164" r="11"/><rect data-n="9" x="14" y="194" width="36" height="56" rx="4"/>
<path data-n="4" d="M-20 300 Q90 262 200 296 Q310 270 420 290 V420 H-20 Z"/>
<path data-n="9" d="M-20 358 Q70 338 140 356 Q230 380 310 354 Q360 340 420 352 V420 H-20 Z"/>
<rect data-n="10" x="276" y="134" width="24" height="84" rx="6"/><circle data-n="10" cx="290" cy="108" r="15"/><circle data-n="10" cx="312" cy="80" r="11"/>
<path data-n="9" d="M92 204 L80 138 Q78 118 98 118 Q116 118 118 136 L128 204 Z"/>
<path data-n="8" d="M112 210 C102 170 108 144 120 134 L112 104 L138 116 H178 L204 104 L196 134 C212 150 212 190 200 210 Z"/>
<ellipse data-n="8" cx="160" cy="168" rx="22" ry="15"/><circle class="k" cx="152" cy="168" r="4"/><circle class="k" cx="168" cy="168" r="4"/>${eyes(159, 142, 20, 4)}
<path class="l" d="M140 188 Q160 204 182 186"/>
<path data-n="3" d="M122 118 C128 80 188 80 194 118 Z"/><ellipse data-n="3" cx="158" cy="118" rx="62" ry="12"/>
<path class="l" d="M234 200 L232 186"/><circle data-n="10" cx="231" cy="174" r="19"/><path class="l" d="M222 174 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M231 155 V165 M214 182 L223 178 M248 182 L239 178"/>
<path data-n="1" d="M80 198 H240 V212 H356 Q374 214 374 232 V296 H80 Z"/>
<path class="l" d="M262 234 H340 M262 252 H340 M262 270 H340"/>
<path data-n="3" d="M322 212 C300 204 304 178 322 178 C320 156 358 150 364 176 C374 190 372 212 344 212 Z"/>
<path data-n="1" d="M362 174 L386 184 L362 194 Z"/><path data-n="1" d="M330 162 Q326 144 340 148 Q348 138 352 152 Q362 154 350 162 Z"/>
${eye(346, 178, 3, 10)}<path class="l" d="M316 190 q10 12 24 2"/>
${wheel(120, 292, 70)}<circle data-n="10" cx="120" cy="292" r="12"/>${wheel(316, 320, 43)}` },

  { title: 'Helicopter', rev: 2, art: `<path data-n="10" d="M-20 372 H46 V354 H104 V382 H170 V366 H236 V388 H300 V356 H360 V376 H420 V420 H-20 Z"/>
<rect data-n="3" x="6" y="384" width="16" height="16"/><rect data-n="3" x="66" y="366" width="16" height="16"/><rect data-n="3" x="194" y="378" width="16" height="16"/><rect data-n="3" x="322" y="368" width="16" height="16"/>
<path data-n="3" d="M118 196 L30 180 V212 L120 248 Z"/>
<path data-n="1" d="M12 148 Q32 140 46 150 L52 212 Q34 222 20 210 Z"/>
<ellipse data-n="10" cx="26" cy="170" rx="14" ry="44"/><circle data-n="1" cx="26" cy="170" r="11"/>
<rect data-n="10" x="184" y="84" width="22" height="42"/>
<path data-n="1" d="M195 82 C142 58 62 58 38 76 C62 96 142 96 195 82 Z"/><path data-n="1" d="M195 82 C248 58 328 58 354 76 C328 96 248 96 195 82 Z"/>
<circle data-n="1" cx="195" cy="82" r="15"/>
<path class="l" d="M148 290 L136 334 M254 290 L266 334"/><rect data-n="10" x="92" y="330" width="224" height="18" rx="9"/>
<path data-n="3" d="M94 206 C94 144 138 118 204 118 C288 118 336 162 336 220 C336 274 288 300 204 300 C132 300 94 262 94 206 Z"/>
<path data-n="5" d="M160 176 C170 142 214 134 254 140 C300 148 334 178 334 214 Q334 238 308 240 H178 Q154 240 160 176 Z"/>
<path data-n="4" d="M220 240 C200 214 210 192 228 188 C218 162 250 154 258 176 C264 178 268 178 274 176 C282 154 314 162 304 188 C324 196 328 220 312 240 Z"/>
${eye(242, 175, 4, 11)}${eye(290, 175, 4, 11)}
<path class="l" d="M232 206 Q266 232 300 204"/>
<path data-n="8" d="M276 214 C310 218 338 204 356 180 C362 166 382 170 378 186 C375 196 366 194 362 194 C344 220 316 232 278 224 Z"/>
<circle class="k" cx="376" cy="156" r="8"/><path class="l" d="M372 150 q-14 -16 -18 -1 M378 148 q2 -18 13 -12"/>
<rect data-n="1" x="108" y="262" width="80" height="20" rx="10"/>` },

  { title: 'Bicycle', rev: 2, art: `<rect data-n="9" x="36" y="150" width="20" height="190"/>
<path data-n="4" d="M46 46 C68 40 88 58 84 76 C102 88 100 122 78 128 C76 152 52 162 40 150 C18 160 0 138 10 120 C-2 102 8 80 24 80 C20 60 30 48 46 46 Z"/>
<rect data-n="9" x="338" y="150" width="18" height="190"/><circle data-n="4" cx="347" cy="130" r="40"/>
<path data-n="4" d="M-20 332 Q100 306 210 328 Q310 308 420 326 V420 H-20 Z"/>
<circle data-n="10" cx="92" cy="284" r="66"/><circle data-n="5" cx="92" cy="284" r="48"/>
<circle data-n="10" cx="308" cy="284" r="66"/><circle data-n="5" cx="308" cy="284" r="48"/>
<path class="l" transform="rotate(35 92 284)" d="M92 236 V332 M44 284 H140"/><path class="l" transform="rotate(-18 308 284)" d="M308 236 V332 M260 284 H356"/>
<path data-n="7" d="M84 280 L142 206 L162 204 L204 281 C238 284 262 256 268 214 L264 178 L282 174 L318 280 L300 290 L286 226 C276 278 238 308 196 302 L92 292 Z M108 280 H184 L152 224 Z"/>
<circle data-n="2" cx="92" cy="284" r="13"/><circle data-n="2" cx="308" cy="284" r="13"/>
<circle data-n="10" cx="196" cy="291" r="18"/>
<polygon class="k" points="190,287 230,258 238,266 200,298"/>
<path data-n="10" d="M246 164 Q268 150 298 162 Q306 170 296 176 Q272 168 256 178 Q244 178 246 164 Z"/>
<path data-n="10" d="M114 198 H184 Q184 216 162 216 H132 Q114 212 114 198 Z"/>
<circle data-n="9" cx="132" cy="62" r="18"/><circle data-n="9" cx="214" cy="62" r="18"/>
<path data-n="9" d="M140 202 C112 180 118 134 146 122 C118 104 122 56 172 52 C224 54 230 104 200 122 C216 130 224 138 232 146 L262 158 Q276 170 262 180 L212 172 C212 190 196 204 170 204 Z"/>
<ellipse data-n="2" cx="173" cy="100" rx="24" ry="17"/><ellipse class="k" cx="173" cy="92" rx="9" ry="6"/>${eyes(173, 72, 18, 4)}
<path class="l" d="M160 106 Q173 118 188 106"/>
<path data-n="2" d="M128 60 C124 4 222 4 218 60 Q173 44 128 60 Z"/><path class="l" d="M150 26 Q146 36 146 50 M196 26 Q200 36 200 50"/>
<path data-n="9" d="M146 180 C176 168 228 182 254 190 Q270 198 262 214 L251 238 Q264 240 264 248 Q263 256 251 256 H222 Q212 254 217 244 L232 210 C212 208 174 216 148 206 Z"/>
<rect data-n="10" x="210" y="256" width="52" height="15" rx="7.5"/>
<path class="l" d="M10 220 H36 M10 244 H30"/>` },

  { title: 'Hot Air Balloon', rev: 2, art: `${cloud(14, 40, .7)}${cloud(318, 24, .7)}
<path data-n="4" d="M-20 368 Q90 336 200 366 Q310 340 420 362 V420 H-20 Z"/>
<path data-n="1" d="M200 14 C296 14 340 90 316 158 C300 208 250 232 238 254 H162 C150 232 100 208 84 158 C60 90 104 14 200 14 Z"/>
<path data-n="3" d="M200 14 C262 14 290 90 274 158 C264 208 236 232 228 254 H172 C164 232 136 208 126 158 C110 90 138 14 200 14 Z"/>
<path data-n="5" d="M200 14 C228 14 236 90 230 158 C228 208 216 232 214 254 H186 C184 232 172 208 170 158 C164 90 172 14 200 14 Z"/>
<path class="l" d="M165 254 L146 322 M235 254 L254 322"/>
<path data-n="9" d="M148 322 C142 300 146 290 152 284 L148 262 L166 272 H182 L198 262 L196 284 C204 296 204 310 198 322 Z"/>
${eyes(173, 290, 12, 4)}<circle class="k" cx="173" cy="302" r="4"/><path class="l" d="M162 308 q6 8 11 0 q6 8 11 0"/>
<circle data-n="10" cx="213" cy="282" r="17"/><circle data-n="10" cx="259" cy="282" r="17"/>
<path data-n="10" d="M210 322 C204 290 216 272 236 272 C256 272 268 290 262 322 Z"/>
${eyes(236, 292, 11, 4)}<circle class="k" cx="236" cy="306" r="5"/><path class="l" d="M224 314 Q236 322 248 314"/>
<rect data-n="9" x="130" y="318" width="140" height="18" rx="9"/>
<path data-n="9" d="M140 336 H260 L248 388 Q246 394 238 394 H162 Q154 394 152 388 Z"/>
<path class="l" d="M170 338 L174 392 M200 338 V392 M230 338 L226 392 M147 364 H253"/>
<rect data-n="1" x="310" y="328" width="56" height="44"/><path data-n="9" d="M302 332 L338 294 L374 332 Z"/><rect data-n="3" x="329" y="342" width="18" height="30"/>` },

  { title: 'Snail Race Car', rev: 2, art: `<rect data-n="10" x="206" y="50" width="14" height="130"/><rect data-n="10" x="166" y="22" width="94" height="38" rx="14"/>
<circle data-n="1" cx="187" cy="41" r="10"/><circle data-n="3" cx="213" cy="41" r="10"/><circle data-n="4" cx="239" cy="41" r="10"/>
${road}
<path data-n="10" d="M66 62 H80 V200 H66 Z"/><path data-n="1" d="M80 66 Q104 54 126 70 Q138 76 148 72 V118 Q130 130 112 116 Q98 108 80 114 Z"/>
<path data-n="4" d="M12 322 Q40 280 90 292 H262 C270 250 262 214 280 186 C300 156 362 158 372 196 C384 232 362 250 352 262 C348 296 356 322 320 326 H30 Q14 328 12 322 Z"/>
<path class="l" d="M298 172 L286 126 M344 168 L364 126"/>
${eye(284, 114, 6, 17)}${eye(368, 114, 6, 17)}
<path data-n="1" d="M282 188 C278 130 370 126 370 186 Q326 168 282 188 Z"/><path data-n="3" d="M290 162 Q326 144 362 160 L366 172 Q326 156 286 176 Z"/>
<circle data-n="1" cx="352" cy="226" r="9"/><path class="l" d="M302 232 Q324 254 348 240"/>
<path data-n="1" d="M326 242 Q330 268 346 262 Q354 254 344 238 Z"/>
<path data-n="1" d="M48 268 C32 176 98 130 158 134 C224 138 250 190 252 232 L282 248 Q298 258 290 278 Q286 292 268 292 H66 Q50 290 48 268 Z"/>
<path class="l" d="M84 240 C70 160 218 146 226 228 C232 262 204 276 190 274"/>
<circle data-n="3" cx="148" cy="212" r="44"/><path data-n="6" d="M130 182 H174 V194 L154 244 H134 L152 196 H130 Z"/>
<path data-n="3" d="M50 252 L12 238 L28 258 L10 272 L30 274 L18 294 L52 280 Z"/>
${wheel(94, 296, 38)}${wheel(232, 296, 38)}` },

  { title: 'Flying Bathtub', rev: 2, art: `${cloud(286, 34, .95)}${cloud(20, 352, .95)}
<circle data-n="5" cx="130" cy="84" r="22"/><circle data-n="5" cx="106" cy="138" r="15"/><circle data-n="5" cx="326" cy="126" r="24"/><circle data-n="5" cx="56" cy="170" r="15"/>
<path data-n="3" d="M168 232 C154 204 166 184 188 176 C160 154 170 92 222 90 C272 90 284 150 256 176 C280 188 288 212 276 232 Z"/>
<rect data-n="6" x="156" y="116" width="134" height="24" rx="12"/>
<circle data-n="6" cx="201" cy="128" r="20"/><circle data-n="6" cx="245" cy="128" r="20"/>${eye(201, 128, 4, 13)}${eye(245, 128, 4, 13)}
<path data-n="2" d="M192 154 Q222 140 254 154 Q244 182 222 182 Q200 180 192 154 Z"/><path class="l" d="M194 158 Q222 170 252 158"/>
<circle data-n="8" cx="316" cy="207" r="17"/><circle data-n="8" cx="92" cy="206" r="20"/><circle data-n="8" cx="126" cy="212" r="24"/><circle data-n="8" cx="162" cy="218" r="17"/><circle data-n="8" cx="292" cy="215" r="20"/>
<path data-n="10" d="M108 310 Q92 326 90 350 Q106 360 122 348 Q124 332 140 322 Z"/><path data-n="10" d="M292 310 Q308 326 310 350 Q294 360 278 348 Q276 332 260 322 Z"/>
<path data-n="6" d="M70 232 H330 C332 300 300 330 252 330 H148 C100 330 68 300 70 232 Z"/>
<rect data-n="10" x="56" y="218" width="288" height="26" rx="13"/>
<path data-n="10" d="M338 222 V196 Q340 172 366 174 Q386 176 386 200 H368 Q368 190 360 192 Q356 194 356 204 V222 Z"/>
<path data-n="3" d="M134 280 C110 228 62 232 14 208 C18 232 28 240 40 244 C24 246 20 252 14 256 C30 270 42 270 54 268 C44 276 44 280 40 286 C70 304 106 298 134 280 Z"/>
<path data-n="3" d="M266 280 C290 228 338 232 386 208 C382 232 372 240 360 244 C376 246 380 252 386 256 C370 270 358 270 346 268 C356 276 356 280 360 286 C330 304 294 298 266 280 Z"/>` },
];
