// Freehand drawing on a book page. While the brush is active, a drag lays down a stroke (or, with
// the eraser, rubs out the strokes it touches). The live stroke is drawn straight into the SVG; the
// finished one is handed to onStroke so it goes through undo and saving like every other change.
import { addPoint, hitStrokes } from './strokes.js';
import { strokeNode, strokeLayer } from './overlay.js';

// opts: active() -> bool, colour() -> string | null (null = eraser), width() -> number,
//       strokes() -> current strokes, onStroke(stroke), onRub(indices)
export function createBrush(page, opts) {
  let live = null; // { id, p, node } while drawing, or { id, rubbed:Set } while erasing
  let fingers = 0;

  const svg = () => page.querySelector('svg.art');
  const at = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg().getScreenCTM().inverse());

  function cancel() {
    live?.node?.remove();
    live?.dimmed?.forEach((n) => n.classList.remove('rub'));
    live = null;
  }

  function rub(x, y) {
    const nodes = svg().querySelectorAll('.strk .bs');
    for (const i of hitStrokes(opts.strokes(), x, y, opts.width() / 2)) {
      if (live.rubbed.has(i)) continue;
      live.rubbed.add(i);
      nodes[i]?.classList.add('rub');
      if (nodes[i]) live.dimmed.push(nodes[i]);
    }
  }

  page.addEventListener('pointerdown', (e) => {
    if (!svg()?.contains(e.target)) return;
    fingers++;
    if (fingers > 1) return cancel(); // a second finger means pinch-zoom, not drawing
    if (!opts.active() || e.button > 0) return;
    const { x, y } = at(e);
    if (opts.colour() === null) {
      live = { id: e.pointerId, rubbed: new Set(), dimmed: [] };
      rub(x, y);
    } else {
      const stroke = { c: opts.colour(), w: opts.width(), p: [] };
      addPoint(stroke.p, x, y);
      live = { id: e.pointerId, stroke, node: strokeNode(stroke) };
      strokeLayer(svg()).append(live.node);
    }
    page.setPointerCapture?.(e.pointerId);
  });

  page.addEventListener('pointermove', (e) => {
    if (!live || e.pointerId !== live.id) return;
    const { x, y } = at(e);
    if (live.rubbed) return rub(x, y);
    if (addPoint(live.stroke.p, x, y)) live.node.replaceWith(live.node = strokeNode(live.stroke));
  });

  const finish = (e) => {
    fingers = Math.max(0, fingers - 1);
    if (!live || e.pointerId !== live.id) return;
    const done = live;
    live = null;
    if (e.type === 'pointercancel') { done.node?.remove(); done.dimmed?.forEach((n) => n.classList.remove('rub')); return; }
    if (done.rubbed) { if (done.rubbed.size) opts.onRub([...done.rubbed]); return; }
    done.node.remove(); // the committed stroke is redrawn from the saved record
    opts.onStroke(done.stroke);
  };
  addEventListener('pointerup', finish);
  addEventListener('pointercancel', finish);

  return { cancel };
}
