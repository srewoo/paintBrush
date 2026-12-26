// Thumbnail grid dialog, used for "All pages" and "My finished pages".
// items: [{ svg: SVGElement, label, finished, current, open() }]
import { t } from './i18n.js';

export function openGrid(title, items, emptyText) {
  const dlg = document.getElementById('grid');
  dlg.querySelector('h2').textContent = title;
  const thumbs = dlg.querySelector('#thumbs');
  thumbs.replaceChildren(...items.map((it) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'thumb';
    if (it.current) b.setAttribute('aria-current', 'page');
    b.append(it.svg, it.label);
    if (it.finished) {
      const badge = document.createElement('span');
      badge.className = 'done-badge';
      badge.setAttribute('aria-label', t('finished'));
      badge.textContent = '★';
      b.append(badge);
    }
    b.addEventListener('click', () => { dlg.close(); it.open(); });
    return b;
  }));
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = emptyText ?? '';
    thumbs.append(empty);
  }
  dlg.showModal();
}
