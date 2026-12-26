// Zoom and pan for the page drawing, via the SVG viewBox: buttons step through fixed levels, two
// fingers pinch to any level, and a one-finger drag pans (unless the brush is drawing). A pan or
// pinch swallows the click that follows it, so it never colours by accident.
const FULL = 400;
const LEVELS = [1, 1.5, 2, 3, 4];
const MAX = LEVELS.at(-1);

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createZoom(page, onChange, { canPan = () => true } = {}) {
  let z = 1;
  let cx = FULL / 2;
  let cy = FULL / 2;
  let drag = null;
  let pinch = null;
  let swallowClick = false;
  const fingers = new Map();

  const svg = () => page.querySelector('svg.art');
  const apply = () => {
    const size = FULL / z;
    cx = clamp(cx, size / 2, FULL - size / 2);
    cy = clamp(cy, size / 2, FULL - size / 2);
    svg()?.setAttribute('viewBox', `${cx - size / 2} ${cy - size / 2} ${size} ${size}`);
    page.classList.toggle('zoomed', z > 1);
    onChange(z);
  };

  function startPinch() {
    const [a, b] = [...fingers.values()];
    const r = svg().getBoundingClientRect();
    const fx = ((a.x + b.x) / 2 - r.left) / r.width;
    const fy = ((a.y + b.y) / 2 - r.top) / r.height;
    const size = FULL / z;
    // The page point under the fingers: it stays under them while the pinch changes the zoom.
    pinch = { d: Math.max(1, gap(a, b)), z, ax: cx - size / 2 + fx * size, ay: cy - size / 2 + fy * size };
    drag = null;
  }

  function movePinch() {
    const [a, b] = [...fingers.values()];
    const r = svg().getBoundingClientRect();
    z = clamp(pinch.z * (gap(a, b) / pinch.d), 1, MAX);
    const size = FULL / z;
    cx = pinch.ax - (((a.x + b.x) / 2 - r.left) / r.width) * size + size / 2;
    cy = pinch.ay - (((a.y + b.y) / 2 - r.top) / r.height) * size + size / 2;
    swallowClick = true;
    apply();
  }

  page.addEventListener('pointerdown', (e) => {
    if (!svg()?.contains(e.target)) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2) return startPinch();
    if (z > 1 && canPan()) drag = { x: e.clientX, y: e.clientY, cx, cy, moved: false, scale: FULL / z / svg().getBoundingClientRect().width };
  });
  page.addEventListener('pointermove', (e) => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && fingers.size >= 2) return movePinch();
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    cx = drag.cx - dx * drag.scale;
    cy = drag.cy - dy * drag.scale;
    apply();
  });
  const release = (e) => {
    fingers.delete(e.pointerId);
    if (fingers.size < 2) pinch = null;
    if (drag?.moved) swallowClick = true;
    drag = null;
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  // Capture phase so the colouring click handler never sees a pan or pinch.
  page.addEventListener('click', (e) => {
    if (swallowClick) { e.stopPropagation(); swallowClick = false; }
  }, true);

  return {
    in: () => { z = LEVELS.find((l) => l > z + 0.01) ?? MAX; apply(); },
    out: () => { z = [...LEVELS].reverse().find((l) => l < z - 0.01) ?? 1; apply(); },
    reset: () => { z = 1; cx = cy = FULL / 2; apply(); },
    // Centre on a point (svg units), zooming in if needed: used by "find missed parts".
    focus: (x, y) => { z = Math.max(z, 2); cx = x; cy = y; apply(); },
    isPinching: () => Boolean(pinch),
  };
}
