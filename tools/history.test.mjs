import test from 'node:test';
import assert from 'node:assert/strict';
import { applyOp, undoLast, blankRecord, UNDO_LIMIT } from '../js/history.js';

const snapshot = (rec) => JSON.parse(JSON.stringify({ f: rec.f, s: rec.s, k: rec.k }));

test('fill then undo restores the previous colour', () => {
  const rec = blankRecord();
  applyOp(rec, { t: 'fill', key: 's0', c: '#ef4444' });
  applyOp(rec, { t: 'fill', key: 's0', c: '#3b82f6' });
  assert.equal(rec.f.s0, '#3b82f6');
  assert.equal(undoLast(rec), true);
  assert.equal(rec.f.s0, '#ef4444');
  undoLast(rec);
  assert.deepEqual(rec.f, {});
  assert.equal(undoLast(rec), false, 'nothing left to undo');
});

test('erasing a part (null colour) can be undone', () => {
  const rec = blankRecord();
  applyOp(rec, { t: 'fill', key: 's1', c: '#22c55e' });
  applyOp(rec, { t: 'fill', key: 's1', c: null });
  assert.equal('s1' in rec.f, false);
  undoLast(rec);
  assert.equal(rec.f.s1, '#22c55e');
});

test('every kind of change round-trips through undo', () => {
  const rec = blankRecord();
  const stroke = (n) => ({ c: '#000000', w: 6, p: [n, n, n + 5, n + 5] });
  const steps = [
    { t: 'fill', key: 's0', c: '#ef4444' },
    { t: 'stick', list: [{ e: '⭐', x: 10, y: 10 }] },
    { t: 'stroke', s: stroke(1) },
    { t: 'stroke', s: stroke(2) },
    { t: 'stroke', s: stroke(3) },
    { t: 'rub', idx: [2, 0] },
    { t: 'fills', map: { s1: '#facc15', s0: '#22c55e' } },
    { t: 'clear' },
  ];
  const before = [];
  for (const op of steps) { before.push(snapshot(rec)); applyOp(rec, op); }
  assert.deepEqual(snapshot(rec), { f: {}, s: [], k: [] }, 'clear empties the page');
  for (let i = steps.length - 1; i >= 0; i--) {
    assert.equal(undoLast(rec), true);
    assert.deepEqual(snapshot(rec), before[i], `undo of step ${i} (${steps[i].t})`);
  }
});

test('rub ignores bad indices and restores strokes in their original order', () => {
  const rec = blankRecord();
  for (const n of [1, 2, 3, 4]) applyOp(rec, { t: 'stroke', s: { c: '#000000', w: 6, p: [n, n] } });
  applyOp(rec, { t: 'rub', idx: [3, 1, 1, 99, -1] });
  assert.deepEqual(rec.k.map((s) => s.p[0]), [1, 3]);
  undoLast(rec);
  assert.deepEqual(rec.k.map((s) => s.p[0]), [1, 2, 3, 4]);
});

test('the undo stack is capped', () => {
  const rec = blankRecord();
  for (let i = 0; i < UNDO_LIMIT + 20; i++) applyOp(rec, { t: 'fill', key: `s${i}`, c: '#ef4444' });
  assert.equal(rec.u.length, UNDO_LIMIT);
});

test('an unknown change is rejected loudly; an unknown undo step is skipped safely', () => {
  const rec = blankRecord();
  assert.throws(() => applyOp(rec, { t: 'nope' }), /Unknown change/);
  rec.u.push({ t: 'from-the-future' });
  assert.equal(undoLast(rec), false);
});
