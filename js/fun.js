// The silly bits that make a page feel alive: googly eyes that follow the finger, a pop when a part
// is coloured, a wobble for "not that one", and a dance when the page is finished. All of it is
// skipped when the device asks for reduced motion.
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EYE_REACH = 0.45; // how far a pupil travels, as a share of its radius

function replay(el, name, ms) {
  if (REDUCED() || !el) return;
  el.classList.remove(name);
  void el.getBoundingClientRect(); // restart the animation if it is already running
  el.classList.add(name);
  setTimeout(() => el.classList.remove(name), ms);
}

export const pop = (el) => replay(el, 'pop', 320);
export const wobble = (el) => replay(el, 'wobble', 420);
export const dance = (svg) => replay(svg, 'dance', 1900);

// Pupils (circle.k.eye) lean toward the pointer while it is over the page.
export function googlyEyes(page) {
  if (REDUCED()) return;
  let frame = 0;
  let last = null;

  const look = () => {
    frame = 0;
    const svg = page.querySelector('svg.art');
    const ctm = svg?.getScreenCTM();
    if (!ctm || !last) return;
    const at = new DOMPoint(last.x, last.y).matrixTransform(ctm.inverse());
    for (const eye of svg.querySelectorAll('circle.eye')) {
      const b = eye.getBBox();
      const own = eye.getCTM();
      const home = svg.getCTM();
      if (!own || !home) continue;
      // The pupil's centre in page units, even when it sits inside a moved or rotated group.
      const c = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(home.inverse().multiply(own));
      const dx = at.x - c.x;
      const dy = at.y - c.y;
      const far = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, far / 60) * (b.width / 2) * EYE_REACH;
      eye.style.translate = `${((dx / far) * reach).toFixed(2)}px ${((dy / far) * reach).toFixed(2)}px`;
    }
  };

  page.addEventListener('pointermove', (e) => {
    last = { x: e.clientX, y: e.clientY };
    frame ||= requestAnimationFrame(look);
  });
  page.addEventListener('pointerleave', () => {
    last = null;
    for (const eye of page.querySelectorAll('circle.eye')) eye.style.translate = '';
  });
}
