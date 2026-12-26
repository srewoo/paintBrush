// The crayon box: set tabs (Bright, Soft, Shiny, Mix, Stickers), the crayon grid, and the "current" chip.
import { SETS, NUMBERED, STICKERS, TAB_ICONS, crayonSvg, ERASER_SVG, cssFill } from './colors.js';
import { t, tc } from './i18n.js';

const eraser = () => ({ id: 'eraser', kind: 'color', value: null, name: t('eraser') });
const crayon = ([name, value], num) => ({ id: `c:${name}`, kind: 'color', value, name: tc(name), num });

export function createPalette({ tabs, grid, chip, onPick = () => {}, stickers = true }) {
  const TABS = [...Object.keys(SETS), ...(stickers ? ['Stickers'] : [])];
  let active = 'Bright';
  let numberMode = false;
  let tool = crayon(SETS.Bright[0]);

  tabs.replaceChildren(...TABS.map((name) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `tab-${name}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', grid.id);
    const icon = document.createElement('span');
    icon.className = 'tab-icon';
    icon.style.background = TAB_ICONS[name] ?? 'none';
    icon.textContent = name === 'Stickers' ? '⭐' : '';
    tab.append(icon, t(`set.${name}`));
    tab.addEventListener('click', () => select(name));
    return tab;
  }));
  // Arrow keys move between tabs (and never turn the page).
  tabs.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(active) + step + TABS.length) % TABS.length];
    select(next);
    tabs.querySelector(`#tab-${next}`).focus();
  });

  function select(name) {
    active = name;
    for (const tab of tabs.children) {
      const on = tab.id === `tab-${name}`;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    }
    grid.setAttribute('aria-labelledby', `tab-${name}`);
    draw();
  }

  function items() {
    if (numberMode) return [...NUMBERED.map((pair, i) => crayon(pair, i + 1)), eraser()];
    if (active === 'Stickers') return STICKERS.map((e) => ({ id: `s:${e}`, kind: 'sticker', value: e, name: t('stickerName', { e }) }));
    return [...SETS[active].map((pair) => crayon(pair)), eraser()];
  }

  function button(it) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = it.kind === 'sticker' ? 'crayon sticker' : 'crayon';
    b.dataset.id = it.id;
    if (it.num) b.dataset.num = it.num;
    b.title = it.name;
    b.setAttribute('aria-label', it.num ? `${it.num}: ${it.name}` : it.name);
    b.setAttribute('aria-pressed', String(it.id === tool.id));
    if (it.kind === 'sticker') {
      const emoji = document.createElement('span');
      emoji.className = 'emoji';
      emoji.textContent = it.value;
      b.append(emoji);
    } else {
      b.innerHTML = `${it.value ? crayonSvg(it.value) : ERASER_SVG}${it.num ? `<b class="crayon-num">${it.num}</b>` : ''}<span></span>`;
      b.querySelector('span').textContent = it.name;
    }
    b.addEventListener('click', () => pick(it));
    return b;
  }

  function draw() {
    tabs.hidden = numberMode;
    grid.replaceChildren(...items().map(button));
    showChip();
  }

  function showChip() {
    const mark = document.createElement('span');
    if (tool.kind === 'sticker') {
      mark.className = 'chip-emoji';
      mark.textContent = tool.value;
    } else {
      mark.className = 'chip-dot';
      mark.style.background = tool.value ? cssFill(tool.value) : '#fff';
    }
    chip.replaceChildren(mark, tool.kind === 'sticker' ? t('sticker') : tool.name);
  }

  function pick(it) {
    tool = it;
    for (const b of grid.children) b.setAttribute('aria-pressed', String(b.dataset.id === it.id));
    showChip();
    onPick(tool);
  }

  select(active);
  return {
    get tool() { return tool; },
    setNumberMode(on) {
      numberMode = on;
      if (on && (tool.kind === 'sticker' || !NUMBERED.some(([, v]) => v === tool.value))) tool = crayon(NUMBERED[0], 1);
      draw();
      onPick(tool);
    },
    // Wiggle the crayon with this number: "that part wants this one".
    hint(num) {
      const b = grid.querySelector(`[data-num="${num}"]`);
      if (!b) return;
      b.classList.remove('hint');
      void b.offsetWidth; // restart the animation if it is already running
      b.classList.add('hint');
      b.scrollIntoView({ block: 'nearest' });
    },
  };
}
