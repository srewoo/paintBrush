// Art lint: renders each page in headless Chrome and reports, per page, how many tappable parts it
// has, how many are too tiny for the age group, how many are fully hidden behind other shapes, and
// whether its colour-by-number key (data-n) is complete and within the age group's colour limit.
// Usage: node tools/lint.mjs pages/7-9/fantasy.js [more files...]   (exit code 1 if any page fails)
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { runChrome } from './chrome.mjs';
import { staticProblems } from './artcheck.mjs';

// Smallest visible area per part, in viewBox units² (the page is 400×400 units).
const MIN_AREA = { '2-3': 1200, '4-6': 180, '7-9': 70 };
const MAX_PARTS = { '2-3': 10, '4-6': 35, '7-9': 90 };
const MIN_PARTS = { '2-3': 3, '4-6': 10, '7-9': 35 };
const MAX_COLOURS = { '2-3': 4, '4-6': 6, '7-9': 10 };

const files = process.argv.slice(2);
if (!files.length) throw new Error('usage: node tools/lint.mjs pages/<age>/<file>.js ...');
const css = readFileSync(new URL('../art.css', import.meta.url), 'utf8');
let failed = false;

// Runs inside the headless page: measures every colourable shape of every drawing.
function measureSource(age) {
  return `
    const SHAPES = ':is(path, circle, ellipse, rect, polygon, polyline):not(.l, .k, .w, .bg)';
    const host = document.getElementById('host');
    const rows = pages.map((p) => {
      host.innerHTML = '<svg class="art age-${age}" viewBox="0 0 400 400" style="width:800px;height:800px;display:block"><rect class="bg" width="400" height="400"/>' + p.art + '</svg>';
      const svg = host.firstChild, pt = svg.createSVGPoint(), N = 16;
      let parts = 0, tiny = 0, hidden = 0, unkeyed = 0;
      const colours = new Set();
      for (const el of svg.querySelectorAll(SHAPES)) {
        const b = el.getBBox(), ctm = el.getScreenCTM();
        let vis = 0;
        for (let a = 0; a < N; a++) for (let c = 0; c < N; c++) {
          pt.x = b.x + b.width * (a + .5) / N; pt.y = b.y + b.height * (c + .5) / N;
          if (!el.isPointInFill(pt)) continue;
          const s = pt.matrixTransform(ctm);
          if (document.elementFromPoint(s.x, s.y) === el) vis++;
        }
        if (!vis) { hidden++; continue; }
        parts++;
        if (vis * b.width * b.height / (N * N) < ${MIN_AREA[age]}) tiny++;
        const n = Number(el.dataset.n);
        if (Number.isInteger(n) && n >= 1 && n <= 10) colours.add(n); else unkeyed++;
      }
      return { title: p.title, parts, tiny, hidden, unkeyed, colours: colours.size, bytes: p.art.length };
    });
    document.getElementById('out').textContent = JSON.stringify(rows);`;
}

for (const file of files) {
  const age = resolve(file).match(/pages[\\/](\d-\d)[\\/]/)?.[1] ?? '4-6';
  const pages = (await import(`${pathToFileURL(resolve(file)).href}?t=${Date.now()}`)).default;
  const html = `<style>${css} body{margin:0}</style><pre id="out" style="position:absolute;left:-9999px"></pre><div id="host" style="position:fixed;left:0;top:0"></div><script>
    const pages = ${JSON.stringify(pages).replace(/</g, '\\u003c')};${measureSource(age)}</script>`;
  const dir = mkdtempSync(join(tmpdir(), 'paintbrush-lint-'));
  writeFileSync(join(dir, 'lint.html'), html);
  const dom = runChrome(['--window-size=900,1000', '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(join(dir, 'lint.html')).href]);
  const rows = JSON.parse(dom.match(/<pre id="out"[^>]*>([\s\S]*?)<\/pre>/)[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  console.log(`\n${file} (ages ${age}: min part ${MIN_AREA[age]} u², ${MIN_PARTS[age]}-${MAX_PARTS[age]} parts, max ${MAX_COLOURS[age]} colours)`);
  rows.forEach((r, i) => {
    const notes = staticProblems(pages[i]);
    if (r.unkeyed) notes.push(`${r.unkeyed} parts without data-n`);
    if (r.colours > MAX_COLOURS[age]) notes.push(`${r.colours} colours (max ${MAX_COLOURS[age]})`);
    if (r.parts < MIN_PARTS[age]) notes.push(`only ${r.parts} parts (min ${MIN_PARTS[age]})`);
    const bad = r.tiny || r.hidden || r.parts > MAX_PARTS[age] || notes.length;
    if (bad) failed = true;
    console.log(`${bad ? '✗' : '✓'} ${r.title.padEnd(22)} parts ${String(r.parts).padStart(3)}  tiny ${String(r.tiny).padStart(2)}  hidden ${String(r.hidden).padStart(2)}  colours ${String(r.colours).padStart(2)}  ${(r.bytes / 1024).toFixed(1)} KB${notes.length ? `  ! ${notes.join('; ')}` : ''}`);
  });
}
process.exitCode = failed ? 1 : 0;
