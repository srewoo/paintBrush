// Backup and restore: everything the app saved, as one JSON file the grown-up keeps. A backup is
// untrusted input when it comes back (it may be hand-edited or from another app), so restore copies
// only known keys with the expected shape and drops the rest. Pure except for exportAll/importAll.
import { STICKERS } from './colors.js';
import { validStroke, MAX_STROKES } from './strokes.js';

export const APP = 'paintBrush';
export const FORMAT = 2;
export const MAX_BACKUP_BYTES = 60 * 1024 * 1024;
const MAX_UPLOADS = 20;
const MAX_FILLS = 2000;
const COLOUR = /^(#[0-9a-f]{6}|url\(#g-[a-z]+\))$/i;
const PART_KEY = /^(bg|s\d{1,4}|p:[\w-]{1,40})$/;
const PAGE_KEY = /^pg:\d-\d\/[^<>"'&]{1,60}$/;
const UPLOAD_ID = /^[a-z0-9]{4,24}$/;
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const inPage = (n) => Number.isFinite(n) && n >= -50 && n <= 450;

function cleanPage(v) {
  if (!isObject(v)) return null;
  const f = {};
  for (const [k, c] of Object.entries(isObject(v.f) ? v.f : {}).slice(0, MAX_FILLS)) {
    if (PART_KEY.test(k) && typeof c === 'string' && COLOUR.test(c)) f[k] = c;
  }
  const s = (Array.isArray(v.s) ? v.s : [])
    .filter((x) => isObject(x) && STICKERS.includes(x.e) && inPage(x.x) && inPage(x.y))
    .slice(0, 200).map((x) => ({ e: x.e, x: x.x, y: x.y }));
  const k = (Array.isArray(v.k) ? v.k : [])
    .filter((x) => validStroke(x) && (x.c === null || COLOUR.test(x.c)))
    .slice(0, MAX_STROKES).map((x) => ({ c: x.c, w: x.w, p: x.p }));
  const rev = Number.isInteger(v.rev) ? v.rev : 0;
  return { f, s, k, u: [], rev }; // undo history is not carried across devices
}

function cleanUploadFills(v) {
  return (Array.isArray(v) ? v : []).filter((op) => isObject(op) && (op.c === null || (typeof op.c === 'string' && COLOUR.test(op.c)))
    && (Array.isArray(op.p) ? validStroke(op) : Number.isFinite(op.x) && Number.isFinite(op.y))).slice(0, 5000);
}

function cleanSettings(v) {
  const s = isObject(v) ? v : {};
  // The PIN and parent lock belong to this device, so a backup can never unlock or re-lock it.
  return {
    muted: Boolean(s.muted),
    numberMode: Boolean(s.numberMode),
    lang: typeof s.lang === 'string' && /^[a-z]{2}$/.test(s.lang) ? s.lang : null,
    brush: [0, 1, 2].includes(s.brush) ? s.brush : 1,
  };
}

function cleanUploads(data, out) {
  const list = (Array.isArray(data.uploads) ? data.uploads : []).filter((m) => isObject(m) && UPLOAD_ID.test(m.id)
    && typeof m.name === 'string' && Number.isInteger(m.w) && Number.isInteger(m.h) && m.w > 0 && m.h > 0 && m.w <= 4000 && m.h <= 4000
    && isObject(data[`up:${m.id}`]) && typeof data[`up:${m.id}`].png === 'string' && PNG.test(data[`up:${m.id}`].png)).slice(0, MAX_UPLOADS);
  out.uploads = list.map((m) => ({ id: m.id, name: m.name.replace(/[<>"'&]/g, '').slice(0, 60), w: m.w, h: m.h }));
  for (const m of list) {
    out[`up:${m.id}`] = { png: data[`up:${m.id}`].png };
    out[`upf:${m.id}`] = cleanUploadFills(data[`upf:${m.id}`]);
  }
}

// Returns { ok: true, data } with only safe, well-formed entries, or { ok: false, reason }.
export function validateBackup(parsed) {
  if (!isObject(parsed) || parsed.app !== APP) return { ok: false, reason: 'not-ours' };
  if (parsed.format !== FORMAT) return { ok: false, reason: 'version' };
  if (!isObject(parsed.data)) return { ok: false, reason: 'empty' };
  const { data } = parsed;
  const out = { settings: cleanSettings(data.settings), indexes: {}, finished: {} };
  for (const [k, v] of Object.entries(isObject(data.indexes) ? data.indexes : {})) {
    if (/^\d-\d$/.test(k) && Number.isInteger(v) && v >= 0 && v < 1000) out.indexes[k] = v;
  }
  for (const [k, v] of Object.entries(isObject(data.finished) ? data.finished : {})) {
    if (PAGE_KEY.test(`pg:${k}`) && v === true) out.finished[k] = true;
  }
  for (const [k, v] of Object.entries(data)) {
    const page = PAGE_KEY.test(k) ? cleanPage(v) : null;
    if (page) out[k] = page;
  }
  cleanUploads(data, out);
  return { ok: true, data: out };
}

export async function exportAll(store, now = new Date()) {
  const data = await store.get(null);
  if (data.settings) data.settings = { ...data.settings, pin: null, locked: false };
  return JSON.stringify({ app: APP, format: FORMAT, exported: now.toISOString(), data });
}

// Replaces this device's pictures with the backup's. Keeps this device's PIN and parent lock.
export async function importAll(store, text, current = {}) {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, reason: 'too-big' };
  let parsed;
  try { parsed = JSON.parse(text); } catch { return { ok: false, reason: 'not-json' }; }
  const checked = validateBackup(parsed);
  if (!checked.ok) return checked;
  const existing = Object.keys(await store.get(null));
  const stale = existing.filter((k) => /^(pg:|up:|upf:)/.test(k) && !(k in checked.data));
  checked.data.settings = { ...checked.data.settings, pin: current.pin ?? null, locked: Boolean(current.locked) };
  checked.data.v = FORMAT;
  if (stale.length) await store.remove(stale);
  await store.set(checked.data);
  return { ok: true, pages: Object.keys(checked.data).filter((k) => k.startsWith('pg:')).length, pictures: checked.data.uploads.length };
}
