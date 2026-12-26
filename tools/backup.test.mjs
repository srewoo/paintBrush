import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryBackend } from '../js/store.js';
import { validateBackup, exportAll, importAll, APP, FORMAT } from '../js/backup.js';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';
const wrap = (data) => ({ app: APP, format: FORMAT, data });

test('rejects files that are not ours', () => {
  assert.equal(validateBackup(null).ok, false);
  assert.equal(validateBackup({ app: 'other', format: FORMAT, data: {} }).reason, 'not-ours');
  assert.equal(validateBackup({ app: APP, format: 99, data: {} }).reason, 'version');
  assert.equal(validateBackup({ app: APP, format: FORMAT }).reason, 'empty');
});

test('keeps well-formed data and drops everything hostile or malformed', () => {
  const { ok, data } = validateBackup(wrap({
    settings: { muted: 1, lang: 'hi', brush: 2, locked: true, pin: { salt: 'a', hash: 'b' }, evil: '<script>' },
    indexes: { '4-6': 3, nope: 1, '2-3': 'x' },
    finished: { '4-6/Cow': true, '4-6/Pig': 'yes' },
    'pg:4-6/Cow': {
      f: { s0: '#ef4444', s1: 'url(#g-gold)', s2: 'red;background:url(http://x)', '<img>': '#ffffff', bg: '#FFFFFF' },
      s: [{ e: '⭐', x: 10, y: 20 }, { e: '<img src=x onerror=alert(1)>', x: 1, y: 1 }, { e: '⭐', x: 9999, y: 1 }],
      k: [{ c: '#3b82f6', w: 6, p: [1, 2, 3, 4] }, { c: 'javascript:alert(1)', w: 6, p: [1, 2] }, { c: '#3b82f6', w: 6, p: [1] }],
      u: [{ t: 'fill' }],
    },
    'pg:4-6/<script>': { f: {} },
    'pg:bad': { f: {} },
    somethingElse: 'ignored',
    uploads: [{ id: 'abcd1', name: 'cat<b>', w: 10, h: 10 }, { id: '../x', name: 'n', w: 1, h: 1 }, { id: 'nopng', name: 'n', w: 1, h: 1 }],
    'up:abcd1': { png: PNG },
    'upf:abcd1': [{ x: 1, y: 2, c: '#ef4444' }, { x: 1, y: 2, c: 'evil' }, { p: [1, 2], w: 5, c: null }],
    'up:nopng': { png: 'data:text/html,<script>' },
  }));
  assert.equal(ok, true);
  assert.deepEqual(data.settings, { muted: true, numberMode: false, lang: 'hi', brush: 2 }, 'no pin or lock comes from a backup');
  assert.deepEqual(data.indexes, { '4-6': 3 });
  assert.deepEqual(data.finished, { '4-6/Cow': true });
  const cow = data['pg:4-6/Cow'];
  assert.deepEqual(cow.f, { s0: '#ef4444', s1: 'url(#g-gold)', bg: '#FFFFFF' });
  assert.deepEqual(cow.s, [{ e: '⭐', x: 10, y: 20 }], 'only real stickers inside the page survive');
  assert.deepEqual(cow.k, [{ c: '#3b82f6', w: 6, p: [1, 2, 3, 4] }]);
  assert.deepEqual(cow.u, []);
  assert.equal('pg:4-6/<script>' in data, false);
  assert.equal('pg:bad' in data, false);
  assert.equal('somethingElse' in data, false);
  assert.deepEqual(data.uploads, [{ id: 'abcd1', name: 'catb', w: 10, h: 10 }]);
  assert.deepEqual(data['upf:abcd1'], [{ x: 1, y: 2, c: '#ef4444' }, { p: [1, 2], w: 5, c: null }]);
  assert.equal('up:nopng' in data, false);
});

test('export then import round-trips pictures and keeps this device\'s PIN', async () => {
  const pin = { salt: 'aa', hash: 'bb' };
  const from = memoryBackend({
    v: 2, settings: { muted: true, locked: true, pin, lang: 'es', brush: 0, numberMode: false },
    finished: { '2-3/Ball': true }, indexes: { '2-3': 4 },
    'pg:2-3/Ball': { f: { s0: '#ef4444' }, s: [], k: [], u: [{ t: 'fill', key: 's0', c: null }] },
    uploads: [{ id: 'abcd1', name: 'cat', w: 10, h: 10 }], 'up:abcd1': { png: PNG }, 'upf:abcd1': [],
  });
  const text = await exportAll(from, new Date('2026-01-02T03:04:05Z'));
  assert.equal(text.includes('"hash":"bb"'), false, 'the PIN hash is not exported');
  assert.equal(JSON.parse(text).exported, '2026-01-02T03:04:05.000Z');

  const myPin = { salt: 'cc', hash: 'dd' };
  const to = memoryBackend({ v: 2, settings: { pin: myPin, locked: true }, 'pg:4-6/Old': { f: { s0: '#000000' }, s: [], k: [], u: [] }, 'up:zzzz9': { png: PNG } });
  const result = await importAll(to, text, { pin: myPin, locked: true });
  assert.deepEqual(result, { ok: true, pages: 1, pictures: 1 });
  assert.deepEqual(to.data.get('pg:2-3/Ball').f, { s0: '#ef4444' });
  assert.equal(to.data.has('pg:4-6/Old'), false, 'restore replaces what was there');
  assert.equal(to.data.has('up:zzzz9'), false);
  assert.deepEqual(to.data.get('settings').pin, myPin);
  assert.equal(to.data.get('settings').locked, true);
  assert.equal(to.data.get('settings').lang, 'es');
});

test('import refuses junk without touching storage', async () => {
  const store = memoryBackend({ v: 2, 'pg:4-6/Cow': { f: { s0: '#ef4444' }, s: [], k: [], u: [] } });
  assert.deepEqual(await importAll(store, 'not json'), { ok: false, reason: 'not-json' });
  assert.equal((await importAll(store, JSON.stringify({ hello: 1 }))).reason, 'not-ours');
  assert.deepEqual(store.data.get('pg:4-6/Cow').f, { s0: '#ef4444' });
});
