// A colourable picture made from an uploaded image. Three stacked layers: tap-to-fill colour at the
// bottom, brush strokes in the middle, the black line art on top (so colour never blurs the outlines).
// The picture's history is a list of steps, each either a fill { x, y, c } or a brush stroke { p, c, w }.
import { lineMask, dilate, createRegions, inkRatio } from './fill.js';
import { GRADIENTS } from './colors.js';

export const MAX_SIDE = 1400;
export const MAX_STEPS = 600;
const INK = [43, 38, 32];

export const isStroke = (step) => Array.isArray(step.p);

// Decode an uploaded file into a line-art PNG (black lines on transparent) scaled to fit MAX_SIDE.
export async function fileToLineArt(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const c = new OffscreenCanvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  g.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  let mask = lineMask(g.getImageData(0, 0, w, h).data, w, h);
  if (Math.max(w, h) > 700) mask = dilate(mask, w, h); // big images: close JPEG hairline gaps
  const out = g.createImageData(w, h);
  for (let i = 0; i < mask.length; i++) {
    if (mask[i]) { out.data[i * 4] = INK[0]; out.data[i * 4 + 1] = INK[1]; out.data[i * 4 + 2] = INK[2]; out.data[i * 4 + 3] = 255; }
  }
  g.clearRect(0, 0, w, h);
  g.putImageData(out, 0, 0);
  const blob = await c.convertToBlob({ type: 'image/png' });
  return { w, h, png: await blobToDataUrl(blob), ink: inkRatio(mask) };
}

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});

const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const gradientId = (value) => value.match(/#g-(\w+)/)?.[1];

function mix(stops, t) {
  const pos = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1);
  const i = Math.floor(pos);
  const f = pos - i;
  return stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * f));
}

// Paint one area's pixels with a solid colour, a gradient crayon (url(#g-id)), or null to erase.
function paintArea(pixels, value, data, w, h) {
  if (!value) {
    for (let n = 0; n < pixels.length; n++) data[pixels[n] * 4 + 3] = 0;
    return;
  }
  const grad = gradientId(value);
  if (!grad || !GRADIENTS[grad]) {
    const [r, g, b] = hexRgb(value);
    for (let n = 0; n < pixels.length; n++) {
      const o = pixels[n] * 4;
      data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = 255;
    }
    return;
  }
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let n = 0; n < pixels.length; n++) {
    const x = pixels[n] % w, y = (pixels[n] / w) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const stops = GRADIENTS[grad].map(hexRgb);
  const span = Math.max(1, (x1 - x0) + (y1 - y0));
  for (let n = 0; n < pixels.length; n++) {
    const i = pixels[n];
    const [r, g, b] = mix(stops, ((i % w) - x0 + ((i / w) | 0) - y0) / span); // diagonal, like the SVG crayons
    const o = i * 4;
    data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = 255;
  }
}

function strokeStyle(ctx, value, w, h) {
  const grad = gradientId(value);
  if (!grad || !GRADIENTS[grad]) return value;
  const g = ctx.createLinearGradient(0, 0, w, h);
  GRADIENTS[grad].forEach((c, i, all) => g.addColorStop(i / (all.length - 1), c));
  return g;
}

function drawStroke(ctx, step, w, h) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = step.w;
  ctx.globalCompositeOperation = step.c ? 'source-over' : 'destination-out'; // null colour = eraser
  ctx.strokeStyle = step.c ? strokeStyle(ctx, step.c, w, h) : '#000';
  ctx.beginPath();
  ctx.moveTo(step.p[0], step.p[1]);
  if (step.p.length === 2) ctx.lineTo(step.p[0] + 0.01, step.p[1]);
  for (let i = 2; i < step.p.length; i += 2) ctx.lineTo(step.p[i], step.p[i + 1]);
  ctx.stroke();
  ctx.restore();
}

async function loadMask(lineCanvas, picture) {
  const { w, h } = picture;
  const img = new Image();
  img.src = picture.png;
  await img.decode();
  const lines = lineCanvas.getContext('2d');
  lines.clearRect(0, 0, w, h);
  lines.drawImage(img, 0, 0);
  const alpha = lines.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = alpha[i * 4 + 3] > 127 ? 1 : 0;
  return mask;
}

export async function createCanvasBook({ colour, strokes, lines }, picture) {
  const { w, h } = picture;
  for (const c of [colour, strokes, lines]) { c.width = w; c.height = h; }
  const regions = createRegions(await loadMask(lines, picture), w, h);
  const fillCtx = colour.getContext('2d');
  const strokeCtx = strokes.getContext('2d');
  let buffer = fillCtx.createImageData(w, h); // the fill layer, kept so one tap repaints one area

  const fillStep = (step) => {
    const area = regions.at(step.x, step.y);
    if (area) paintArea(area.pixels, step.c, buffer.data, w, h);
  };

  return {
    hits: (x, y) => Boolean(regions.at(x, y)),
    // Redraw everything from the history (after loading or undo).
    render(steps) {
      buffer = fillCtx.createImageData(w, h);
      strokeCtx.clearRect(0, 0, w, h);
      for (const step of steps) (isStroke(step) ? drawStroke(strokeCtx, step, w, h) : fillStep(step));
      fillCtx.putImageData(buffer, 0, 0);
    },
    // Draw one new step on top of what is already there: the cheap path for every tap and stroke.
    add(step) {
      if (isStroke(step)) return drawStroke(strokeCtx, step, w, h);
      fillStep(step);
      fillCtx.putImageData(buffer, 0, 0);
    },
    // Shorten a long history: a fill that a later fill of the same area replaced no longer matters.
    compact(steps) {
      const lastFill = new Map();
      steps.forEach((s, i) => { if (!isStroke(s)) lastFill.set(regions.at(s.x, s.y)?.id ?? `none${i}`, i); });
      const keep = new Set(lastFill.values());
      return steps.filter((s, i) => isStroke(s) || keep.has(i));
    },
    // Picture with white paper, colours, strokes and lines flattened, for Save / Print.
    flatten() {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
      g.drawImage(colour, 0, 0);
      g.drawImage(strokes, 0, 0);
      g.drawImage(lines, 0, 0);
      return c;
    },
  };
}
