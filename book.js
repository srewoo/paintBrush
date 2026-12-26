import { GROUPS } from './js/data.js';
import { drawGradients, NUMBERED, SURPRISE } from './js/colors.js';
import { backend } from './js/store.js';
import { loadState, pageKey } from './js/state.js';
import { applyOp, undoLast } from './js/history.js';
import { setLang, pickLang, applyI18n, t, tp } from './js/i18n.js';
import { findTargets } from './js/reach.js';
import { shapeIndex, numberOf } from './js/shapes.js';
import { drawOverlays, STICKER_SIZE } from './js/overlay.js';
import { renderPage, paintFills, svgOf } from './js/pageview.js';
import { createPalette } from './js/palette.js';
import { createModes } from './js/modes.js';
import { createZoom } from './js/zoom.js';
import { createBrush } from './js/brush.js';
import { MAX_STROKES } from './js/strokes.js';
import { celebrate } from './js/cheer.js';
import { pop, wobble, dance, googlyEyes } from './js/fun.js';
import { initShelf } from './js/shelf.js';
import { parentGate } from './js/gate.js';
import { initSettings } from './js/settings.js';
import { savePng } from './js/save.js';
import { sfx, setMuted, isMuted } from './js/sound.js';
import { labelShapes, bindShapeKeys } from './js/shapekeys.js';
import { confirmTwice, setupPrint, flipSheet } from './js/controls.js';
import { toast } from './js/toast.js';
import { registerOffline } from './js/pwa.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLIP_MS = REDUCED ? 0 : 700;
const $ = (id) => document.getElementById(id);
const page = $('page');

const state = await loadState(backend());
const { settings } = state;
await setLang(pickLang(settings.lang, navigator.languages));
applyI18n();
setMuted(settings.muted);
state.onError(() => toast(t('save.fail'), { warn: true }));
addEventListener('pagehide', () => state.flush());
document.addEventListener('visibilitychange', () => { if (document.hidden) state.flush(); });

let group = GROUPS[1];
let index = 0;
let targets = []; // reachable parts on the open page, from findTargets()
let parts = new Map(); // element -> { key, n } for every colourable element on the open page
let busy = false;

const key = (i = index, g = group) => pageKey(g, g.pages[i]);
const ageLabel = (g) => t('age', { a: g.id.replace('-', '–') });
const titleOf = (p) => (p.cover ? t('cover') : tp(p.title));
const gate = () => parentGate(settings.pin);
const guarded = (action) => async () => { if (!settings.locked || await gate()) action(); };

// A page's saved record. A drawing whose `rev` changed since it was coloured starts with clean colours.
function record(i = index, g = group, create = true) {
  const k = key(i, g);
  const rec = create ? state.page(k) : state.peek(k);
  const rev = g.pages[i].rev ?? 0;
  if ((rec.rev ?? 0) !== rev && !Object.isFrozen(rec)) {
    Object.assign(rec, { f: {}, u: [], rev });
    delete state.finished[k];
    state.touchPage(k);
  }
  return rec;
}

drawGradients($('defs'));
const palette = createPalette({ tabs: $('sets'), grid: $('palette'), chip: $('current') });
const modes = createModes($('modes'), {
  size: settings.brush,
  onChange: ({ size }) => { settings.brush = size; state.touch('settings'); page.classList.toggle('brushing', drawing()); },
});
const drawing = () => modes.mode === 'brush' && palette.tool.kind === 'color';
const zoom = createZoom(page, (z) => {
  $('zoomOut').disabled = z === 1;
  $('zoomLevel').textContent = `${Math.round(z * 100)}%`;
}, { canPan: () => !drawing() });
googlyEyes(page);

function render(el, i, g = group) {
  const p = g.pages[i];
  return renderPage(el, {
    age: g.id, art: p.art, title: titleOf(p), hint: p.cover ? t('cover.hint') : null, number: i || '', rec: record(i, g, false),
  });
}

const complete = (rec = record()) => targets.length > 0 && targets.every((part) => rec.f[part.key]);

// Repaint the open page from its record. Returns true when every part is coloured.
function refresh() {
  const svg = svgOf(page);
  const rec = record();
  const k = key();
  paintFills(svg, rec.f);
  drawOverlays(svg, {
    age: group.id, strokes: rec.k, stickers: rec.s,
    labels: settings.numberMode ? targets.filter((part) => !rec.f[part.key]).map((part) => ({ x: part.x, y: part.y, text: numberOf(k, part) })) : null,
  });
  const done = targets.filter((part) => rec.f[part.key]).length;
  const all = complete(rec);
  $('progressText').textContent = all ? t('progress.done') : t('progress.parts', { d: done, n: targets.length });
  $('progressFill').style.width = `${targets.length ? (100 * done) / targets.length : 0}%`;
  $('findMissed').hidden = !done || all;
  if (Boolean(state.finished[k]) !== all) {
    if (all) state.finished[k] = true; else delete state.finished[k];
    state.touch('finished');
  }
  return all;
}

function show(i) {
  index = i;
  $('stage').querySelectorAll('.cheer').forEach((c) => c.remove()); // a cheer belongs to the page that earned it
  const svg = render(page, i);
  record(); // make sure the open page has a real record
  zoom.reset();
  parts = new Map(shapeIndex(svg).map((part) => [part.el, part]));
  targets = findTargets(svg);
  labelShapes(targets, (part, n) => (settings.numberMode ? t('partNum', { n: n + 1, c: numberOf(key(), part) }) : t('part', { n: n + 1 })));
  refresh();
  $('count').textContent = `${ageLabel(group)} · ${i ? t('count.page', { i, n: group.pages.length - 1 }) : t('cover')}`;
  $('prev').disabled = i === 0;
  $('next').disabled = i === group.pages.length - 1;
  if (state.indexes[group.id] !== i) { state.indexes[group.id] = i; state.touch('indexes'); }
}

// Every change goes through here: apply (with its undo step), repaint, celebrate on completion, save.
function commit(op) {
  const wasDone = complete();
  applyOp(record(), op);
  state.touchPage(key());
  if (refresh() && !wasDone) {
    celebrate($('stage'), REDUCED, t(`cheer.${1 + Math.floor(Math.random() * 5)}`));
    dance(svgOf(page));
    sfx.cheer();
  }
}

function paint(el) {
  const part = parts.get(el);
  if (!part) return;
  const { value } = palette.tool;
  // Colour by number: the part only takes its own crayon. The eraser and the background stay free.
  if (settings.numberMode && value && part.key !== 'bg') {
    const want = numberOf(key(), part);
    if (NUMBERED[want - 1][1] !== value) {
      wobble(el);
      sfx.nope();
      palette.hint(want);
      return toast(t('num.wrong', { n: want }), { ms: 2500 });
    }
  }
  commit({ t: 'fill', key: part.key, c: value });
  pop(el);
  value ? sfx.pop() : sfx.erase();
}

// Sticker tool: tap empty space to place one, tap an existing sticker to peel it off.
function stick(x, y) {
  const reach = STICKER_SIZE[group.id] * 0.6;
  const list = [...record().s];
  const hit = list.findIndex((s) => Math.hypot(s.x - x, s.y - y) < reach);
  if (hit >= 0) list.splice(hit, 1); else list.push({ e: palette.tool.value, x, y });
  commit({ t: 'stick', list });
  Math.random() < 0.3 ? sfx.boing() : sfx.sticker();
}

page.addEventListener('click', (e) => {
  const svg = svgOf(page);
  if (busy || !svg?.contains(e.target)) return;
  if (palette.tool.kind === 'sticker') {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    stick(at.x, at.y);
  } else if (!drawing() && e.target !== svg) {
    paint(e.target);
  }
});
bindShapeKeys(page, () => targets, (el, part) => {
  if (palette.tool.kind === 'sticker') stick(part.x, part.y); else paint(el);
});
createBrush(page, {
  active: () => !busy && drawing() && !zoom.isPinching(),
  colour: () => palette.tool.value,
  width: () => modes.width,
  strokes: () => record().k,
  onStroke: (s) => (record().k.length >= MAX_STROKES ? (refresh(), toast(t('strokes.full'), { warn: true })) : commit({ t: 'stroke', s })),
  onRub: (idx) => { commit({ t: 'rub', idx }); sfx.erase(); },
});
$('palette').addEventListener('click', () => page.classList.toggle('brushing', drawing()));

async function turn(to) {
  if (busy || to < 0 || to >= group.pages.length || to === index) return;
  busy = true;
  sfx.flip();
  const forward = to > index;
  const sheet = document.createElement('section');
  sheet.className = 'page sheet';
  if (forward) { sheet.innerHTML = page.innerHTML; show(to); } else render(sheet, to);
  $('stage').append(sheet);
  await flipSheet(sheet, forward, FLIP_MS);
  if (!forward) show(to);
  sheet.remove();
  busy = false;
}

function openGroup(g, i = state.indexes[g.id] ?? 0) {
  group = g;
  $('welcome').hidden = true;
  $('app').hidden = false;
  $('zoomTools').hidden = g.id === '2-3';
  show(Math.min(i, g.pages.length - 1));
  $('next').focus();
}

function thumb(g, i) {
  const tmp = document.createElement('div');
  return render(tmp, i, g);
}

$('prev').addEventListener('click', () => turn(index - 1));
$('next').addEventListener('click', () => turn(index + 1));
document.addEventListener('keydown', (e) => {
  if (!$('welcome').hidden || document.querySelector('dialog[open]')) return;
  if (e.target.closest('[role=tablist], #palette, #modes, svg.art, input, select')) return;
  if (e.key === 'ArrowRight') turn(index + 1);
  if (e.key === 'ArrowLeft') turn(index - 1);
});

$('undo').addEventListener('click', () => {
  if (!undoLast(record())) return;
  state.touchPage(key());
  refresh();
});

// "Surprise me!": colours every blank part at random (or re-rolls the whole page once it is full).
$('surprise').addEventListener('click', () => {
  const rec = record();
  const blank = targets.filter((part) => !rec.f[part.key]);
  const chosen = blank.length ? blank : targets;
  if (!chosen.length) return;
  commit({ t: 'fills', map: Object.fromEntries(chosen.map((part) => [part.key, SURPRISE[Math.floor(Math.random() * SURPRISE.length)]])) });
  chosen.forEach((part) => pop(part.el));
  sfx.giggle();
});

// Erase needs a second tap (or the grown-up check when the parent lock is on).
const eraseNow = () => { commit({ t: 'clear' }); sfx.erase(); };
const eraseTwice = confirmTwice($('clear'), t('erase.again'), eraseNow);
$('clear').addEventListener('click', async () => {
  if (!settings.locked) eraseTwice();
  else if (await gate()) eraseNow();
});

$('findMissed').addEventListener('click', () => {
  const rec = record();
  const missed = targets.filter((part) => !rec.f[part.key]);
  if (!missed.length) return;
  if (group.id !== '2-3') zoom.focus(missed[0].x, missed[0].y);
  missed.forEach((part) => part.el.classList.add('flash'));
  setTimeout(() => missed.forEach((part) => part.el.classList.remove('flash')), 2400);
});
$('zoomIn').onclick = zoom.in; $('zoomOut').onclick = zoom.out;

function syncToggles() {
  $('numbers').setAttribute('aria-pressed', String(settings.numberMode));
  $('sound').setAttribute('aria-pressed', String(!isMuted()));
  $('sound').querySelector('.lbl').textContent = isMuted() ? t('sound.off') : t('sound.on');
  $('setSound').checked = !isMuted();
  $('surprise').hidden = settings.numberMode;
  modes.setEnabled(!settings.numberMode);
  palette.setNumberMode(settings.numberMode);
  page.classList.toggle('brushing', drawing());
}

$('numbers').addEventListener('click', () => {
  settings.numberMode = !settings.numberMode;
  state.touch('settings');
  syncToggles();
  show(index);
});
const toggleSound = (on) => { setMuted(!on); settings.muted = !on; state.touch('settings'); syncToggles(); };
$('sound').addEventListener('click', () => toggleSound(isMuted()));

$('save').addEventListener('click', () => savePng(svgOf(page), titleOf(group.pages[index])));
setupPrint($('print'), $('printDlg'));

const { goHome } = initShelf({
  state, key, ageLabel, titleOf, thumb, gate, turn, openGroup,
  open: () => ({ group, index }),
  reshow: () => show(index),
});

$('home').addEventListener('click', guarded(goHome));
initSettings({ state, gate, onSound: toggleSound });
syncToggles();
goHome();
registerOffline();
