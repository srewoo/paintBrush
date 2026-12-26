import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryBackend } from '../js/store.js';
import { loadState, migrate, pageKey, VERSION } from '../js/state.js';

test('pageKey prefers a page id and falls back to its title', () => {
  assert.equal(pageKey({ id: '4-6' }, { title: 'Cow' }), '4-6/Cow');
  assert.equal(pageKey({ id: '4-6' }, { id: 'cover', title: 'Cover' }), '4-6/cover');
});

test('a fresh install gets defaults', async () => {
  const store = memoryBackend();
  const state = await loadState(store);
  assert.equal(state.settings.locked, false);
  assert.equal(state.settings.pin, null);
  assert.equal(store.data.get('v'), VERSION);
});

test('version 1 data migrates: settings and stickers kept, element-index fills dropped', async () => {
  const store = memoryBackend({
    fills: { '4-6/Cow': { 3: '#ef4444' } },
    stickers: { '4-6/Cow': [{ e: '⭐', x: 1, y: 2 }], '4-6/Pig': [] },
    finished: { '4-6/Cow': true },
    undo: { '4-6/Cow': [{ f: {}, s: [] }] },
    indexes: { '4-6': 7 },
    muted: true, locked: true, numberMode: true,
    uploads: [{ id: 'abc1', name: 'x', w: 1, h: 1 }],
  });
  const state = await loadState(store);
  assert.deepEqual([state.settings.muted, state.settings.locked, state.settings.numberMode], [true, true, true]);
  assert.equal(state.indexes['4-6'], 7);
  assert.deepEqual(state.finished, {}, 'finished stars reset with the colours');
  assert.deepEqual(state.peek('4-6/Cow').f, {});
  assert.deepEqual(state.peek('4-6/Cow').s, [{ e: '⭐', x: 1, y: 2 }]);
  for (const old of ['fills', 'stickers', 'undo', 'muted']) assert.equal(store.data.has(old), false, `${old} removed`);
  assert.equal(store.data.has('pg:4-6/Pig'), false, 'empty pages are not created');
  assert.equal(store.data.has('uploads'), true, 'uploaded pictures are untouched');
});

test('migrate is a no-op on current data', () => {
  assert.deepEqual(migrate({ v: VERSION, settings: {} }), { set: {}, remove: [] });
});

test('only the touched page is written, and peek never creates a record', async () => {
  const store = memoryBackend();
  const state = await loadState(store);
  state.peek('4-6/Pig');
  state.page('4-6/Cow').f.s0 = '#ef4444';
  state.touchPage('4-6/Cow');
  await state.flush();
  assert.deepEqual(store.data.get('pg:4-6/Cow').f, { s0: '#ef4444' });
  assert.equal(store.data.has('pg:4-6/Pig'), false);
});

test('clearPages removes records and their finished stars', async () => {
  const store = memoryBackend();
  const state = await loadState(store);
  state.page('2-3/Ball').f.s0 = '#ef4444';
  state.finished['2-3/Ball'] = true;
  state.touchPage('2-3/Ball');
  state.touch('finished');
  await state.flush();
  state.clearPages(['2-3/Ball']);
  await state.flush();
  assert.equal(store.data.has('pg:2-3/Ball'), false);
  assert.deepEqual(store.data.get('finished'), {});
  assert.equal(state.hasWork('2-3/Ball'), false);
});

test('a failed write is reported and retried, never swallowed', async () => {
  const quota = Object.assign(new Error('QUOTA_BYTES quota exceeded'), { name: 'QuotaExceededError' });
  const store = memoryBackend();
  const state = await loadState(store);
  const failing = memoryBackend({}, { failWith: quota });
  const realSet = store.set;
  store.set = failing.set;
  const seen = [];
  state.onError((err) => seen.push(err));
  state.page('4-6/Cow').f.s0 = '#ef4444';
  state.touchPage('4-6/Cow');
  await state.flush();
  assert.equal(seen.length, 1);
  assert.equal(seen[0], quota);
  store.set = realSet; // space freed
  await state.flush();
  assert.deepEqual(store.data.get('pg:4-6/Cow').f, { s0: '#ef4444' }, 'the queued change is saved on the next attempt');
});
