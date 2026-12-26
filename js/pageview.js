// Drawing a page (art + saved colours + strokes + stickers) into any container: the book, the flip
// sheet, thumbnails.
import { bleedGround } from './bleed.js';
import { drawOverlays } from './overlay.js';
import { shapeIndex } from './shapes.js';

export const svgOf = (el) => el.querySelector('svg.art');

export function paintFills(svg, fills) {
  for (const { el, key } of shapeIndex(svg)) el.style.fill = fills[key] ?? '';
}

// view: { age, art, title, hint, number, rec }  hint: small helper line instead of a title (the cover)
export function renderPage(el, view) {
  // `art` is the app's own bundled drawing markup, never user input.
  el.innerHTML = `<svg class="art age-${view.age}" viewBox="0 0 400 400" role="img">
    <rect class="bg" width="400" height="400"/>${view.art}</svg><h2></h2><span class="num"></span>`;
  const svg = svgOf(el);
  svg.setAttribute('aria-label', view.title);
  const heading = el.querySelector('h2');
  if (view.hint) {
    const hint = document.createElement('span');
    hint.className = 'hint';
    hint.textContent = view.hint;
    heading.append(hint);
  } else {
    heading.textContent = view.title;
  }
  el.querySelector('.num').textContent = view.number ?? '';
  bleedGround(svg, view.art);
  paintFills(svg, view.rec.f);
  drawOverlays(svg, { age: view.age, strokes: view.rec.k, stickers: view.rec.s });
  return svg;
}
