// Small pure modules: brush strokes, part keys, PIN, translations lookup.
import test from 'node:test';
import assert from 'node:assert/strict';
import { addPoint, strokePath, hitStrokes, validStroke, MAX_POINTS } from '../js/strokes.js';
import { partKeys, hashNumber, numberOf } from '../js/shapes.js';
import { makePin, checkPin, validPin, hardQuestion } from '../js/pin.js';
import { pickLang, fillIn } from '../js/i18n.js';

test('addPoint skips tiny moves and stops at the point cap', () => {
  const p = [];
  assert.equal(addPoint(p, 10, 10), true);
  assert.equal(addPoint(p, 10.4, 10.3), false, 'under the minimum step');
  assert.equal(addPoint(p, 14.26, 10), true);
  assert.deepEqual(p, [10, 10, 14.3, 10], 'rounded to a tenth');
  const full = new Array(MAX_POINTS * 2).fill(0);
  assert.equal(addPoint(full, 300, 300), false);
});

test('strokePath: a single point is a dot, more points are a polyline', () => {
  assert.equal(strokePath([]), '');
  assert.equal(strokePath([5, 6]), 'M5 6l0.01 0');
  assert.equal(strokePath([1, 2, 3, 4, 5, 6]), 'M1 2L3 4L5 6');
});

test('hitStrokes finds strokes near the point, counting their width', () => {
  const strokes = [
    { c: '#000000', w: 6, p: [0, 0, 100, 0] },
    { c: '#000000', w: 30, p: [0, 50, 100, 50] },
    { c: '#000000', w: 6, p: [200, 200] },
  ];
  assert.deepEqual(hitStrokes(strokes, 50, 5, 3), [0]);
  assert.deepEqual(hitStrokes(strokes, 50, 34, 3), [1], 'a thick stroke is hit from further away');
  assert.deepEqual(hitStrokes(strokes, 201, 201, 3), [2], 'a dot can be hit');
  assert.deepEqual(hitStrokes(strokes, 300, 300, 3), []);
});

test('validStroke rejects malformed strokes', () => {
  assert.equal(validStroke({ c: '#ef4444', w: 6, p: [1, 2] }), true);
  assert.equal(validStroke({ c: null, w: 6, p: [1, 2, 3, 4] }), true);
  for (const bad of [null, {}, { c: 1, w: 6, p: [1, 2] }, { c: '#fff', w: 0, p: [1, 2] }, { c: '#fff', w: 6, p: [1] },
    { c: '#fff', w: 6, p: [1, 'x'] }, { c: '#fff', w: 6, p: new Array(MAX_POINTS * 2 + 2).fill(1) }]) {
    assert.equal(validStroke(bad), false);
  }
});

test('part keys ignore detail and survive a named part', () => {
  assert.deepEqual(partKeys([{ bg: true }, {}, { p: 'hat' }, {}]), ['bg', 's0', 'p:hat', 's1']);
});

test('colour numbers: designed number wins, fallback is stable and 1-10', () => {
  assert.equal(numberOf('4-6/Cow', { key: 's0', n: 4 }), 4);
  const n = numberOf('4-6/Cow', { key: 's0', n: null });
  assert.equal(n, hashNumber('4-6/Cow', 's0'));
  assert.ok(n >= 1 && n <= 10);
});

test('PIN: stored as a salted hash, checked exactly', async () => {
  const rec = await makePin('4821');
  assert.equal(JSON.stringify(rec).includes('4821'), false, 'the PIN itself is never stored');
  assert.equal(await checkPin('4821', rec), true);
  assert.equal(await checkPin('4822', rec), false);
  assert.equal(await checkPin('4821', null), false);
  assert.notEqual((await makePin('4821')).hash, rec.hash, 'a fresh salt every time');
  await assert.rejects(() => makePin('12'), /4 to 8 digits/);
  assert.deepEqual(['1234', '12345678', '123', 'abcd', '123456789'].map(validPin), [true, true, false, false, false]);
});

test('the fallback question is a two-digit times one-digit sum', () => {
  for (const r of [0, 0.5, 0.999]) {
    const q = hardQuestion(() => r);
    const [a, b] = q.text.split(' × ').map(Number);
    assert.ok(a >= 12 && a <= 19 && b >= 6 && b <= 9);
    assert.equal(q.answer, a * b);
  }
});

test('language choice and placeholders', () => {
  assert.equal(pickLang('hi', ['fr-FR']), 'hi');
  assert.equal(pickLang(null, ['de-DE', 'fr-FR']), 'fr');
  assert.equal(pickLang('xx', ['zz']), 'en');
  assert.equal(fillIn('Page {i} of {n}', { i: 2, n: 60 }), 'Page 2 of 60');
  assert.equal(fillIn('Keep {this}', {}), 'Keep {this}');
});
