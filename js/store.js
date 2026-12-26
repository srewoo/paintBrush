// Key-value storage with one API for both homes of the app: chrome.storage.local when it runs as an
// extension, IndexedDB when it runs as a plain web app (tablets, phones). Every backend offers
// get(keys | null) -> object, set(object), remove(keys). get(null) returns everything.
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const list = (keys) => (Array.isArray(keys) ? keys : [keys]);

export function chromeBackend(area) {
  return {
    get: (keys) => area.get(keys),
    set: (items) => area.set(items),
    remove: (keys) => area.remove(keys),
  };
}

// In-memory backend for tests. `failWith` makes every write reject, to exercise error paths.
export function memoryBackend(seed = {}, { failWith = null } = {}) {
  const data = new Map(Object.entries(clone(seed)));
  const pick = (keys) => Object.fromEntries(list(keys).filter((k) => data.has(k)).map((k) => [k, clone(data.get(k))]));
  return {
    data,
    async get(keys) { return keys == null ? clone(Object.fromEntries(data)) : pick(keys); },
    async set(items) {
      if (failWith) throw failWith;
      for (const [k, v] of Object.entries(items)) data.set(k, clone(v));
    },
    async remove(keys) {
      if (failWith) throw failWith;
      for (const k of list(keys)) data.delete(k);
    },
  };
}

const done = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
const settled = (tx) => new Promise((resolve, reject) => {
  tx.oncomplete = () => resolve();
  tx.onerror = () => reject(tx.error);
  tx.onabort = () => reject(tx.error ?? new Error('Storage write was aborted'));
});

export function idbBackend(name = 'paintbrush') {
  let opening = null;
  const open = () => (opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
  const kv = async (mode) => (await open()).transaction('kv', mode).objectStore('kv');
  return {
    async get(keys) {
      const os = await kv('readonly');
      if (keys == null) {
        const [names, values] = await Promise.all([done(os.getAllKeys()), done(os.getAll())]);
        return Object.fromEntries(names.map((k, i) => [k, values[i]]));
      }
      const wanted = list(keys);
      const values = await Promise.all(wanted.map((k) => done(os.get(k))));
      return Object.fromEntries(wanted.map((k, i) => [k, values[i]]).filter(([, v]) => v !== undefined));
    },
    async set(items) {
      const os = await kv('readwrite');
      for (const [k, v] of Object.entries(items)) os.put(v, k);
      await settled(os.transaction);
    },
    async remove(keys) {
      const os = await kv('readwrite');
      for (const k of list(keys)) os.delete(k);
      await settled(os.transaction);
    },
  };
}

export const isExtension = () => Boolean(globalThis.chrome?.storage?.local);

let chosen = null;
// The backend for this run. Chosen lazily so importing this module never touches storage.
export function backend() {
  return (chosen ??= isExtension() ? chromeBackend(globalThis.chrome.storage.local) : idbBackend());
}
