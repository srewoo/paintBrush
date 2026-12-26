// Translations. English ships in the main bundle; other languages load on demand. Missing strings
// fall back to English, so a half-translated language never shows a blank label.
import en from './lang/en.js';

export const LANGS = [['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['hi', 'हिन्दी']];
const LOADERS = {
  en: async () => en,
  es: async () => (await import('./lang/es.js')).default,
  fr: async () => (await import('./lang/fr.js')).default,
  hi: async () => (await import('./lang/hi.js')).default,
};

let dict = en;
let current = 'en';

// The saved choice if there is one, else the first browser language we have, else English.
export function pickLang(saved, browserLangs = []) {
  if (saved && LOADERS[saved]) return saved;
  for (const tag of browserLangs) {
    const code = String(tag).slice(0, 2).toLowerCase();
    if (LOADERS[code]) return code;
  }
  return 'en';
}

export async function setLang(code) {
  current = LOADERS[code] ? code : 'en';
  try {
    dict = await LOADERS[current]();
  } catch {
    current = 'en';
    dict = en;
  }
  if (globalThis.document) document.documentElement.lang = current;
  return current;
}

export const lang = () => current;

export function fillIn(text, vars = {}) {
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

export const t = (key, vars) => fillIn(dict.ui?.[key] ?? en.ui[key] ?? key, vars);
export const tc = (name) => dict.colors?.[name] ?? name; // crayon names
export const tp = (title) => dict.titles?.[title] ?? title; // page titles

// Fills in static HTML: data-i18n (text), data-i18n-title, data-i18n-aria (aria-label).
export function applyI18n(root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
  for (const el of root.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
}
