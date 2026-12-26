// Parent PIN. Only a salted SHA-256 hash is stored, never the PIN itself. This keeps a curious child
// (or a sibling peeking at storage) out; it is not protection against someone with full access to
// the computer, who could simply remove the app's data.
const PIN_FORMAT = /^\d{4,8}$/;

export const validPin = (pin) => PIN_FORMAT.test(pin);

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');

async function digest(salt, pin) {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', data)));
}

export async function makePin(pin) {
  if (!validPin(pin)) throw new Error('A PIN is 4 to 8 digits');
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, hash: await digest(salt, pin) };
}

export async function checkPin(pin, record) {
  if (!record?.salt || !record?.hash || typeof pin !== 'string') return false;
  return (await digest(record.salt, pin)) === record.hash;
}

// With no PIN set, grown-ups answer a sum instead: two digits times one digit, which is beyond most
// under-tens to do in their head. Returns { text, answer }.
export function hardQuestion(random = Math.random) {
  const a = 12 + Math.floor(random() * 8); // 12-19
  const b = 6 + Math.floor(random() * 4); // 6-9
  return { text: `${a} × ${b}`, answer: a * b };
}
