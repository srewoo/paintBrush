// The tool switch above the crayons: Fill (tap a part) or Brush (draw freehand), plus brush size.
import { BRUSH_WIDTHS } from './strokes.js';
import { t } from './i18n.js';

const ICON = {
  fill: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l8 8-7 7a2 2 0 01-3 0l-5-5a2 2 0 010-3zM5 12h13M20 15s2 2.5 2 4a2 2 0 01-4 0c0-1.5 2-4 2-4z"/></svg>',
  brush: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3l1 1-9 10-3-3zM8 13c-3 0-4 2-4 4s-1 3-2 3c5 2 9 0 9-4z"/></svg>',
};

function toggle(id, pressed) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mode';
  b.dataset.mode = id;
  b.setAttribute('aria-pressed', String(pressed));
  b.innerHTML = `${ICON[id]}<span class="lbl"></span>`;
  b.querySelector('.lbl').textContent = t(`mode.${id}`);
  return b;
}

// el: container. size: 0-2. onChange({ mode, size }) fires on every change.
export function createModes(el, { size = 1, onChange = () => {} } = {}) {
  let mode = 'fill';
  let enabled = true;

  const modes = document.createElement('div');
  modes.className = 'mode-row';
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', t('mode.label'));
  modes.append(toggle('fill', true), toggle('brush', false));

  const sizes = document.createElement('div');
  sizes.className = 'size-row';
  sizes.setAttribute('role', 'group');
  sizes.setAttribute('aria-label', t('size.label'));
  sizes.append(...BRUSH_WIDTHS.map((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'size';
    b.dataset.size = i;
    b.title = t(`size.${i}`);
    b.setAttribute('aria-label', t(`size.${i}`));
    const dot = document.createElement('span');
    dot.style.width = dot.style.height = `${6 + i * 8}px`;
    b.append(dot);
    return b;
  }));
  el.replaceChildren(modes, sizes);

  function sync() {
    for (const b of modes.children) b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    for (const b of sizes.children) b.setAttribute('aria-pressed', String(Number(b.dataset.size) === size));
    sizes.hidden = mode !== 'brush';
    el.hidden = !enabled;
  }
  const set = (next) => {
    mode = next.mode ?? mode;
    size = next.size ?? size;
    sync();
    onChange({ mode, size });
  };

  modes.addEventListener('click', (e) => { const b = e.target.closest('.mode'); if (b) set({ mode: b.dataset.mode }); });
  sizes.addEventListener('click', (e) => { const b = e.target.closest('.size'); if (b) set({ size: Number(b.dataset.size) }); });
  sync();

  return {
    get mode() { return enabled ? mode : 'fill'; },
    get width() { return BRUSH_WIDTHS[size]; },
    // Colour-by-number is fill only, so the switch hides while it is on.
    setEnabled(on) { enabled = on; sync(); },
  };
}
