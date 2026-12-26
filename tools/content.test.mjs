// The shipped content hangs together: every drawing follows the markup rules and every language is complete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS } from '../js/data.js';
import { SETS, NUMBERED, STICKERS } from '../js/colors.js';
import { LANGS } from '../js/i18n.js';
import { staticProblems } from './artcheck.mjs';
import en from '../js/lang/en.js';

const drawings = GROUPS.flatMap((g) => g.pages.filter((p) => !p.cover).map((p) => ({ g, p })));
const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();

test('each age group has 60 pages with unique names', () => {
  for (const g of GROUPS) {
    const ids = g.pages.map((p) => p.id ?? p.title);
    assert.equal(g.pages.length - 1, 60, `ages ${g.id}`);
    assert.equal(new Set(ids).size, ids.length, `duplicate page in ${g.id}`);
  }
});

test('every drawing follows the markup rules and has a full colour key', () => {
  for (const { g, p } of drawings) {
    assert.deepEqual(staticProblems(p), [], `${g.id}/${p.title}`);
    // Every colourable tag (no class attribute) carries data-n.
    const tags = p.art.match(/<(path|circle|ellipse|rect|polygon)\b[^>]*>/g) ?? [];
    const unkeyed = tags.filter((tag) => !/\sclass=/.test(tag) && !/\sdata-n="\d+"/.test(tag));
    assert.deepEqual(unkeyed, [], `${g.id}/${p.title} has parts without data-n`);
  }
});

test('the artcheck catches forbidden markup', () => {
  assert.deepEqual(staticProblems({ title: 'ok', art: '<circle data-n="1" r="5"/>' }), []);
  assert.match(staticProblems({ title: 'x', art: '<circle fill="red" r="5"/>' })[0], /fill/);
  assert.match(staticProblems({ title: 'x', art: '<script>1</script>' })[0], /script/);
  assert.match(staticProblems({ title: 'x', art: '<circle onclick="x()" r="5"/>' })[0], /onclick/);
  assert.match(staticProblems({ title: 'x', art: '<circle data-n="11" r="5"/>' })[0], /data-n/);
  assert.match(staticProblems({ title: 'x', art: '<circle data-p="a"/><circle data-p="a"/>' })[0], /twice/);
  assert.deepEqual(staticProblems({ title: '', art: 'x' }), ['missing title']);
});

test('colour-by-number has ten distinct crayons and stickers are unique', () => {
  assert.equal(NUMBERED.length, 10);
  assert.equal(new Set(NUMBERED.map(([, v]) => v)).size, 10);
  assert.equal(new Set(STICKERS).size, STICKERS.length);
});

test('every language has every string, placeholder, crayon name and page title', async () => {
  const crayons = Object.values(SETS).flat().map(([name]) => name);
  const titles = [...new Set(drawings.map(({ p }) => p.title))];
  for (const [code] of LANGS.filter(([c]) => c !== 'en')) {
    const dict = (await import(`../js/lang/${code}.js`)).default;
    for (const [key, text] of Object.entries(en.ui)) {
      assert.equal(typeof dict.ui[key], 'string', `${code}: missing ui "${key}"`);
      assert.equal(placeholders(dict.ui[key]), placeholders(text), `${code}: placeholders differ in "${key}"`);
    }
    assert.deepEqual(crayons.filter((n) => !dict.colors[n]), [], `${code}: missing crayon names`);
    assert.deepEqual(titles.filter((n) => !dict.titles[n]), [], `${code}: missing page titles`);
  }
});
