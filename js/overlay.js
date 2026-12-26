// Things drawn on top of a page's art: brush strokes, colour-by-number labels and stickers. They live
// at the end of the SVG (after the art) and are never colourable, so they cannot disturb saved fills.
// Order, back to front: art, strokes, number labels, stickers.
// Built with DOM calls, never markup strings: sticker and stroke data comes from storage or a backup.
import { strokePath } from './strokes.js';

const NS = 'http://www.w3.org/2000/svg';
const LABEL = { '2-3': 30, '4-6': 15, '7-9': 10 };
export const STICKER_SIZE = { '2-3': 64, '4-6': 50, '7-9': 40 };

const el = (name, attrs = {}) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

// Brush colour: gradient crayons use the page-sized twin gradient, so thin strokes still show it.
export const strokePaint = (c) => c.replace('#g-', '#gu-');

export function strokeNode(s) {
  const path = el('path', { class: 'l bs', d: strokePath(s.p), 'stroke-width': s.w });
  path.style.stroke = strokePaint(s.c);
  return path;
}

// The layer brush strokes live in: after the art, under number labels and stickers. Strokes blend
// with what is beneath them (see .strk in tools.css), so the black outlines always show through.
export function strokeLayer(svg) {
  let strokes = svg.querySelector('.strk');
  if (strokes) return strokes;
  strokes = el('g', { class: 'strk', 'aria-hidden': 'true' });
  const above = svg.querySelector('.nums, .stks');
  if (above) above.before(strokes); else svg.append(strokes);
  return strokes;
}

// { age, strokes, stickers, labels }  labels: [{ x, y, text }] or null
export function drawOverlays(svg, { age, strokes, stickers, labels }) {
  svg.querySelectorAll('.nums, .stks').forEach((n) => n.remove());
  if (strokes?.length) strokeLayer(svg).replaceChildren(...strokes.map(strokeNode));
  else svg.querySelector('.strk')?.remove();
  if (labels?.length) {
    const g = el('g', { class: 'nums', 'aria-hidden': 'true' });
    g.append(...labels.map((l) => {
      const text = el('text', { class: 'l nl', x: l.x.toFixed(1), y: l.y.toFixed(1), 'font-size': LABEL[age] });
      text.textContent = l.text;
      return text;
    }));
    svg.append(g);
  }
  if (stickers?.length) {
    const g = el('g', { class: 'stks', 'aria-hidden': 'true' });
    g.append(...stickers.map((s) => {
      const text = el('text', { class: 'l stk', x: Number(s.x).toFixed(1), y: Number(s.y).toFixed(1), 'font-size': STICKER_SIZE[age] });
      text.textContent = s.e;
      return text;
    }));
    svg.append(g);
  }
}
