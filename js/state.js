// Everything the book remembers, and how it gets to disk. Each page is its own storage key, so a tap
// rewrites one small record instead of the whole book, and writes are batched. A failed write is
// reported through onError (never swallowed) and retried on the next change.
import { blankRecord } from './history.js';

export const VERSION = 2;
export const DEFAULT_SETTINGS = { muted: false, locked: false, numberMode: false, lang: null, pin: null, brush: 1 };
const V1_KEYS = ['fills', 'stickers', 'undo', 'muted', 'locked', 'numberMode'];
const SAVE_DELAY = 250;
const EMPTY = Object.freeze({ f: Object.freeze({}), s: Object.freeze([]), k: Object.freeze([]), u: Object.freeze([]) });

export const pageKey = (group, page) => `${group.id}/${page.id ?? page.title}`;

// Turns whatever is on disk into the current layout. Returns { set, remove } to apply; both empty when
// already current. Version 1 kept fills keyed by raw element position, which no longer matches the
// redrawn art, so its colours are dropped; stickers (stored by position on the page) carry over.
export function migrate(raw) {
  if (raw.v === VERSION) return { set: {}, remove: [] };
  const set = {
    v: VERSION,
    settings: { ...DEFAULT_SETTINGS, muted: Boolean(raw.muted), locked: Boolean(raw.locked), numberMode: Boolean(raw.numberMode) },
    indexes: raw.indexes ?? {},
    finished: {},
  };
  for (const [key, list] of Object.entries(raw.stickers ?? {})) {
    if (Array.isArray(list) && list.length) set[`pg:${key}`] = { ...blankRecord(), s: list };
  }
  return { set, remove: V1_KEYS.filter((k) => k in raw) };
}

export async function loadState(store) {
  let raw = await store.get(null);
  const plan = migrate(raw);
  if (Object.keys(plan.set).length) {
    await store.set(plan.set);
    if (plan.remove.length) await store.remove(plan.remove);
    raw = await store.get(null);
  }
  return createState(store, raw);
}

function createState(store, raw) {
  const pages = new Map();
  for (const [k, v] of Object.entries(raw)) {
    if (k.startsWith('pg:')) pages.set(k.slice(3), { ...blankRecord(), ...v });
  }
  const state = {
    settings: { ...DEFAULT_SETTINGS, ...raw.settings },
    indexes: raw.indexes ?? {},
    finished: raw.finished ?? {},
  };
  const dirty = new Set();
  const gone = new Set();
  const listeners = new Set();
  let timer = null;
  let writing = Promise.resolve();

  async function write() {
    const items = {};
    const names = [...dirty];
    const removals = [...gone];
    dirty.clear();
    gone.clear();
    for (const name of names) items[name] = name.startsWith('pg:') ? pages.get(name.slice(3)) : state[name];
    try {
      if (removals.length) await store.remove(removals);
      if (names.length) await store.set(items);
    } catch (err) {
      names.forEach((n) => dirty.add(n)); // keep them queued so the next save retries
      removals.forEach((n) => gone.add(n));
      listeners.forEach((fn) => fn(err));
    }
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => { writing = writing.then(write); }, SAVE_DELAY);
  }

  return Object.assign(state, {
    // The record for a page (created empty the first time it is asked for).
    page(key) {
      if (!pages.has(key)) pages.set(key, blankRecord());
      return pages.get(key);
    },
    // Read-only look at a page that may not exist yet (thumbnails): never creates a record.
    peek: (key) => pages.get(key) ?? EMPTY,
    hasWork: (key) => {
      const r = pages.get(key);
      return Boolean(r && (Object.keys(r.f).length || r.s.length || r.k.length));
    },
    touchPage(key) { gone.delete(`pg:${key}`); dirty.add(`pg:${key}`); schedule(); },
    touch(name) { dirty.add(name); schedule(); },
    clearPages(keys) {
      for (const key of keys) {
        pages.delete(key);
        delete state.finished[key];
        dirty.delete(`pg:${key}`);
        gone.add(`pg:${key}`);
      }
      dirty.add('finished');
      schedule();
    },
    // Write now (page hide, before a backup). Resolves when the disk is up to date.
    flush() {
      clearTimeout(timer);
      writing = writing.then(write);
      return writing;
    },
    onError(fn) { listeners.add(fn); },
  });
}
