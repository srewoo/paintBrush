// Changes to one page's record and how to undo them. A record is { f: fills by part key,
// s: stickers, k: brush strokes, u: undo stack }. Undo entries are small inverse steps (not full
// snapshots), so a page with many brush strokes still saves in a few kilobytes. Pure: no DOM, no storage.
export const UNDO_LIMIT = 30;

export const blankRecord = () => ({ f: {}, s: [], k: [], u: [] });

const remember = (rec, inverse) => {
  rec.u.push(inverse);
  if (rec.u.length > UNDO_LIMIT) rec.u.shift();
};

// Each handler applies the change and returns the step that reverses it.
const APPLY = {
  // { t: 'fill', key, c }  c = colour, or null to erase that part
  fill(rec, op) {
    const prev = rec.f[op.key] ?? null;
    if (op.c) rec.f[op.key] = op.c; else delete rec.f[op.key];
    return { t: 'fill', key: op.key, c: prev };
  },
  // { t: 'fills', map }  several parts at once ("Surprise me!")
  fills(rec, op) {
    const prev = { ...rec.f };
    Object.assign(rec.f, op.map);
    return { t: 'setf', f: prev };
  },
  // { t: 'stick', list }  the page's whole sticker list after the change
  stick(rec, op) {
    const prev = rec.s;
    rec.s = op.list;
    return { t: 'stick', list: prev };
  },
  // { t: 'stroke', s }  one finished brush stroke
  stroke(rec, op) {
    rec.k.push(op.s);
    return { t: 'unstroke' };
  },
  // { t: 'rub', idx }  the eraser removed these strokes (indices into rec.k)
  rub(rec, op) {
    const gone = [...new Set(op.idx)].filter((i) => i >= 0 && i < rec.k.length).sort((a, b) => a - b);
    const items = gone.map((i) => [i, rec.k[i]]);
    rec.k = rec.k.filter((_, i) => !gone.includes(i));
    return { t: 'restroke', items };
  },
  // { t: 'clear' }  erase the whole page
  clear(rec) {
    const prev = { t: 'all', f: rec.f, s: rec.s, k: rec.k };
    rec.f = {};
    rec.s = [];
    rec.k = [];
    return prev;
  },
};

const REVERT = {
  fill: (rec, step) => APPLY.fill(rec, step),
  setf: (rec, step) => { rec.f = step.f; },
  stick: (rec, step) => { rec.s = step.list; },
  unstroke: (rec) => { rec.k.pop(); },
  restroke: (rec, step) => { for (const [i, s] of step.items) rec.k.splice(i, 0, s); },
  all: (rec, step) => { rec.f = step.f; rec.s = step.s; rec.k = step.k; },
};

export function applyOp(rec, op) {
  const handler = APPLY[op.t];
  if (!handler) throw new Error(`Unknown change "${op.t}"`);
  remember(rec, handler(rec, op));
}

// Reverses the most recent change. Returns false when there is nothing left to undo.
export function undoLast(rec) {
  const step = rec.u.pop();
  if (!step) return false;
  const revert = REVERT[step.t];
  if (!revert) return false; // a step written by a newer version: skip it rather than corrupt the page
  revert(rec, step);
  return true;
}
