// Uploaded pictures in storage: an index list plus one key per picture (its line-art PNG) and one per
// picture's colouring steps, so a tap only rewrites a few bytes.
import { backend } from './store.js';

const INDEX = 'uploads';
export const MAX_PICTURES = 20;

// Errors carry a code the page turns into a translated message.
const fail = (code) => Object.assign(new Error(code), { code });

export async function listPictures() {
  return (await backend().get(INDEX))[INDEX] ?? [];
}

export async function addPicture({ name, w, h, png }) {
  const list = await listPictures();
  if (list.length >= MAX_PICTURES) throw fail('max');
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const meta = { id, name: name.slice(0, 60), w, h };
  await backend().set({ [`up:${id}`]: { png }, [`upf:${id}`]: [], [INDEX]: [meta, ...list] });
  return meta;
}

export async function loadPicture(meta) {
  const got = await backend().get([`up:${meta.id}`, `upf:${meta.id}`]);
  if (!got[`up:${meta.id}`]) throw fail('missing');
  return { ...meta, png: got[`up:${meta.id}`].png, fills: got[`upf:${meta.id}`] ?? [] };
}

export const saveFills = (id, fills) => backend().set({ [`upf:${id}`]: fills });

export async function deletePicture(id) {
  const list = (await listPictures()).filter((p) => p.id !== id);
  await backend().remove([`up:${id}`, `upf:${id}`]);
  await backend().set({ [INDEX]: list });
}
