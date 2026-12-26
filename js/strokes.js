// Brush-stroke geometry. A stroke is { c: colour, w: width, p: [x0, y0, x1, y1, ...] } in page units
// (the page is 400×400). Pure functions, shared by the SVG book and the uploaded-picture canvas.
export const BRUSH_WIDTHS = [6, 14, 28];
export const MAX_STROKES = 400;
export const MAX_POINTS = 600;
const MIN_STEP = 1.5;

const round = (n) => Math.round(n * 10) / 10;

// Adds a point if the finger moved far enough. Returns true when the stroke grew.
export function addPoint(p, x, y, minStep = MIN_STEP) {
  const n = p.length;
  if (n >= MAX_POINTS * 2) return false;
  if (n && Math.hypot(x - p[n - 2], y - p[n - 1]) < minStep) return false;
  p.push(round(x), round(y));
  return true;
}

// SVG path data. A single point becomes a dot (a zero-length line with a round cap).
export function strokePath(p) {
  if (p.length < 2) return '';
  if (p.length === 2) return `M${p[0]} ${p[1]}l0.01 0`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
  return d;
}

function distToSegment(x, y, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
}

// Indices of the strokes that pass within `reach` of (x, y): what the eraser rubs out.
export function hitStrokes(strokes, x, y, reach) {
  const out = [];
  strokes.forEach((s, n) => {
    const { p } = s;
    const limit = reach + s.w / 2;
    for (let i = 0; i < p.length; i += 2) {
      const j = Math.min(i + 2, p.length - 2);
      if (distToSegment(x, y, p[i], p[i + 1], p[j], p[j + 1]) <= limit) { out.push(n); return; }
    }
  });
  return out;
}

// Is this a stroke we are willing to load from disk or a backup?
export function validStroke(s) {
  return Boolean(s) && typeof s === 'object'
    && (s.c === null || typeof s.c === 'string')
    && Number.isFinite(s.w) && s.w > 0 && s.w <= 80
    && Array.isArray(s.p) && s.p.length >= 2 && s.p.length % 2 === 0 && s.p.length <= MAX_POINTS * 2
    && s.p.every(Number.isFinite);
}
