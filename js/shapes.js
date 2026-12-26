// Which elements of a drawing can be coloured, and the stable key each one is saved under.
// Keys count only colourable parts, so adding detail lines or black bits to a drawing never shifts
// a child's saved colours. A part can also carry data-p="name" to keep its key through a reorder.
export const PAINTABLE = ':is(path, circle, ellipse, rect, polygon, polyline, text):not(.l, .k, .w)';

// parts: [{ bg: boolean, p: string | undefined }] in document order -> their storage keys.
export function partKeys(parts) {
  let ordinal = 0;
  return parts.map((part) => {
    if (part.bg) return 'bg';
    if (part.p) return `p:${part.p}`;
    return `s${ordinal++}`;
  });
}

// [{ el, key, n }] for every colourable element. n is the designed colour number (1-10) or null.
export function shapeIndex(svg) {
  const els = [...svg.querySelectorAll(PAINTABLE)];
  const keys = partKeys(els.map((el) => ({ bg: el.classList.contains('bg'), p: el.dataset.p })));
  return els.map((el, i) => {
    const n = Number(el.dataset.n);
    return { el, key: keys[i], n: Number.isInteger(n) && n >= 1 && n <= 10 ? n : null };
  });
}

// Fallback colour number for a part with no designed one: stable, so a page always shows the same numbers.
export function hashNumber(pageKey, key) {
  let h = 2166136261;
  for (const ch of `${pageKey}:${key}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10) + 1;
}

export const numberOf = (pageKey, part) => part.n ?? hashNumber(pageKey, part.key);
