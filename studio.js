// "Color your own picture": upload a line drawing, tap to fill or draw with the brush, saved locally.
import { drawGradients } from './js/colors.js';
import { createPalette } from './js/palette.js';
import { createModes } from './js/modes.js';
import { fileToLineArt, createCanvasBook, MAX_STEPS } from './js/canvasbook.js';
import { listPictures, addPicture, loadPicture, saveFills, deletePicture, MAX_PICTURES } from './js/uploads.js';
import { addPoint } from './js/strokes.js';
import { backend } from './js/store.js';
import { loadState } from './js/state.js';
import { setLang, pickLang, applyI18n, t } from './js/i18n.js';
import { parentGate } from './js/gate.js';
import { confirmTwice } from './js/controls.js';
import { sfx, setMuted } from './js/sound.js';
import { registerOffline } from './js/pwa.js';

const MAX_BYTES = 15 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp'];
const $ = (id) => document.getElementById(id);

const { settings } = await loadState(backend());
await setLang(pickLang(settings.lang, navigator.languages));
applyI18n();
setMuted(settings.muted);
drawGradients($('defs'));
const palette = createPalette({ tabs: $('sets'), grid: $('palette'), chip: $('current'), stickers: false });
const modes = createModes($('modes'), {
  size: settings.brush,
  onChange: ({ mode }) => $('sheet').classList.toggle('brushing', mode === 'brush'),
});
// With the parent lock on, uploading, erasing and deleting need a grown-up.
const allowed = async () => !settings.locked || parentGate(settings.pin);

let current = null; // { meta, book, steps }
let erased = null; // steps before "Erase colors", so Undo can bring them back
let live = null; // the brush stroke being drawn

function status(text, warn = false) {
  $('status').textContent = text;
  $('status').classList.toggle('warn', warn);
}

// Storage and decoding errors, as a message a child's grown-up can act on.
function explain(err) {
  if (err.code === 'max') return t('studio.max', { n: MAX_PICTURES });
  if (err.code === 'missing') return t('studio.missing');
  if (/quota/i.test(`${err.name} ${err.message}`)) return t('studio.quota');
  return t('studio.cantOpen');
}

async function handleFile(file) {
  if (!file) return;
  if (!TYPES.includes(file.type)) return status(t('studio.badType'), true);
  if (file.size > MAX_BYTES) return status(t('studio.tooBig'), true);
  status(t('studio.working'));
  try {
    const art = await fileToLineArt(file);
    const meta = await addPicture({ name: file.name.replace(/\.[^.]+$/, '') || t('studio.defaultName'), ...art });
    await open(meta);
    status(art.ink > 0.35 ? t('studio.photo') : t('studio.ready'), art.ink > 0.35);
  } catch (err) {
    status(explain(err), true);
  }
  await drawMine();
}

async function open(meta) {
  const pic = await loadPicture(meta);
  $('empty').hidden = true;
  $('sheet').hidden = false;
  const book = await createCanvasBook({ colour: $('colour'), strokes: $('strokes'), lines: $('lines') }, pic);
  current = { meta, book, steps: pic.fills };
  erased = null;
  book.render(current.steps);
  $('save').disabled = $('print').disabled = false;
  for (const b of document.querySelectorAll('.pic > button:first-child')) b.setAttribute('aria-current', String(b.dataset.id === meta.id));
}

function persist() {
  saveFills(current.meta.id, current.steps).catch((err) => status(explain(err), true));
}

// Add one step (a fill or a finished stroke) to the picture and save it.
function addStep(step) {
  current.steps.push(step);
  erased = null;
  if (current.steps.length > MAX_STEPS) {
    current.steps = current.book.compact(current.steps);
    current.book.render(current.steps);
  } else {
    current.book.add(step);
  }
  persist();
}

const canvasPoint = (e) => {
  const r = $('colour').getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * $('colour').width, y: ((e.clientY - r.top) / r.height) * $('colour').height };
};
// Brush sizes are in page units (a 400-unit page), scaled to this picture's pixels.
const brushWidth = () => (modes.width * Math.max($('colour').width, $('colour').height)) / 400;

$('colour').addEventListener('click', (e) => {
  if (!current || modes.mode === 'brush') return;
  const { x, y } = canvasPoint(e);
  if (!current.book.hits(x, y)) return;
  const c = palette.tool.value;
  addStep({ x: Math.round(x), y: Math.round(y), c });
  c ? sfx.pop() : sfx.erase();
});

$('colour').addEventListener('pointerdown', (e) => {
  if (!current || modes.mode !== 'brush' || e.button > 0) return;
  const { x, y } = canvasPoint(e);
  live = { id: e.pointerId, step: { c: palette.tool.value, w: Math.round(brushWidth()), p: [] } };
  addPoint(live.step.p, x, y);
  current.book.add(live.step); // a tap alone leaves a dot
  $('colour').setPointerCapture(e.pointerId);
});
$('colour').addEventListener('pointermove', (e) => {
  if (!live || e.pointerId !== live.id) return;
  const { x, y } = canvasPoint(e);
  const { p } = live.step;
  if (!addPoint(p, x, y, 2)) return;
  // Draw just the newest segment so a long stroke stays quick.
  current.book.add({ ...live.step, p: p.slice(Math.max(0, p.length - 4)) });
});
const endStroke = (e) => {
  if (!live || e.pointerId !== live.id) return;
  const { step } = live;
  live = null;
  current.steps.push(step);
  erased = null;
  current.book.render(current.steps); // one clean pass replaces the segment-by-segment preview
  persist();
};
$('colour').addEventListener('pointerup', endStroke);
$('colour').addEventListener('pointercancel', endStroke);

$('undo').addEventListener('click', () => {
  if (!current) return;
  if (erased) { current.steps = erased; erased = null; } else if (!current.steps.pop()) return;
  current.book.render(current.steps);
  persist();
});

const eraseNow = () => {
  if (!current?.steps.length) return;
  erased = current.steps;
  current.steps = [];
  current.book.render(current.steps);
  sfx.erase();
  persist();
};
const eraseTwice = confirmTwice($('clear'), t('erase.again'), eraseNow);
$('clear').addEventListener('click', async () => {
  if (!settings.locked) eraseTwice();
  else if (await parentGate(settings.pin)) eraseNow();
});

$('save').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = current.book.flatten().toDataURL('image/png');
  a.download = `${current.meta.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'my-picture'}-colored.png`;
  a.click();
});

$('print').addEventListener('click', async () => {
  $('printImg').src = current.book.flatten().toDataURL('image/png');
  await $('printImg').decode();
  window.print();
});

function pictureTile(meta) {
  const wrap = document.createElement('div');
  wrap.className = 'pic';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.dataset.id = meta.id;
  btn.title = meta.name;
  btn.setAttribute('aria-label', t('studio.open', { name: meta.name }));
  btn.setAttribute('aria-current', String(current?.meta.id === meta.id));
  const img = document.createElement('img');
  img.alt = '';
  btn.append(img);
  loadPicture(meta).then((p) => { img.src = p.png; }, () => { btn.disabled = true; });
  btn.addEventListener('click', () => open(meta).catch((err) => status(explain(err), true)));
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'del';
  del.innerHTML = '<span class="lbl">✕</span>';
  del.setAttribute('aria-label', t('studio.delete', { name: meta.name }));
  const remove = confirmTwice(del, t('studio.deleteQ'), async () => {
    await deletePicture(meta.id);
    if (current?.meta.id === meta.id) {
      current = null;
      $('sheet').hidden = true;
      $('empty').hidden = false;
      $('save').disabled = $('print').disabled = true;
    }
    drawMine();
  });
  del.addEventListener('click', async () => { if (await allowed()) remove(); });
  wrap.append(btn, del);
  return wrap;
}

async function drawMine() {
  const list = await listPictures();
  $('mine').replaceChildren(...list.map(pictureTile));
  if (list.length) return;
  const note = document.createElement('p');
  note.className = 'empty-note';
  note.textContent = t('studio.mineEmpty');
  $('mine').append(note);
}

for (const input of [$('file'), $('file2')]) {
  let cleared = false;
  // The file chooser opens only after the grown-up check when the parent lock is on.
  input.addEventListener('click', async (e) => {
    if (!settings.locked || cleared) { cleared = false; return; }
    e.preventDefault();
    if (await parentGate(settings.pin)) { cleared = true; input.click(); }
  });
  input.addEventListener('change', () => { handleFile(input.files[0]); input.value = ''; });
}
$('drop').addEventListener('dragover', (e) => { e.preventDefault(); $('drop').classList.add('over'); });
$('drop').addEventListener('dragleave', () => $('drop').classList.remove('over'));
$('drop').addEventListener('drop', async (e) => {
  e.preventDefault();
  $('drop').classList.remove('over');
  const [file] = e.dataTransfer.files;
  if (await allowed()) handleFile(file);
});

await drawMine();
const [first] = await listPictures();
if (first) await open(first).catch((err) => status(explain(err), true));
registerOffline();
