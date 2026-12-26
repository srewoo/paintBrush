// Renders one pages/*.js file to a PNG grid for eyeballing the art.
// Usage: node tools/preview.mjs pages/4-6/farm.js /path/out.png [--colors]
// Line width follows the age folder. --colors fills every part with its colour-by-number colour (data-n),
// so you can check that the designed colour key looks right (unkeyed parts show hot pink).
import { readFileSync, writeFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runChrome } from './chrome.mjs';

const args = process.argv.slice(2);
const coloured = args.includes('--colors');
const [file, out] = args.filter((a) => !a.startsWith('--'));
if (!file || !out) throw new Error('usage: node tools/preview.mjs pages/<file>.js <out.png> [--colors]');

// Same ten colours, in the same order, as NUMBERED in js/colors.js.
const KEY = ['#ef4444', '#fb923c', '#facc15', '#22c55e', '#7dd3fc', '#3b82f6', '#a78bfa', '#f9a8d4', '#92582f', '#a8a29e'];
const keyCss = coloured
  ? `svg.art :is(path,circle,ellipse,rect,polygon):not(.l,.k,.w,.bg){fill:#ff00aa}${KEY.map((c, i) => `svg.art [data-n="${i + 1}"]:not(.l,.k,.w){fill:${c}}`).join('')}`
  : '';

const pages = (await import(pathToFileURL(resolve(file)).href + `?t=${Date.now()}`)).default;
const css = readFileSync(new URL('../art.css', import.meta.url), 'utf8');
const age = resolve(file).match(/pages[\\/](\d-\d)[\\/]/)?.[1] ?? '4-6';
const cells = pages.map((p) => `<figure>
  <svg class="art age-${age}" viewBox="0 0 400 400"><rect class="bg" width="400" height="400"/>${p.art}</svg>
  <figcaption>${p.title}</figcaption></figure>`).join('');
const html = `<style>${css}${keyCss} body{margin:0;display:grid;grid-template-columns:repeat(4,380px);gap:10px;padding:10px;font:20px sans-serif}
figure{margin:0;border:1px solid #ccc;overflow:hidden} svg{width:380px;height:380px;display:block} figcaption{text-align:center}</style>${cells}`;
const htmlPath = out.replace(/\.png$/, '.html');
writeFileSync(htmlPath, html);
const rows = Math.ceil(pages.length / 4);
rmSync(out, { force: true });
runChrome([`--screenshot=${out}`, `--window-size=1570,${rows * 415 + 20}`, pathToFileURL(htmlPath).href],
  { done: () => existsSync(out) && statSync(out).size > 0 });
console.log(`${pages.length} pages -> ${out}`);
