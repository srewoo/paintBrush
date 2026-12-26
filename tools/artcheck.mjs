// Checks on a page's markup that need no browser (shared by the lint and the unit tests).
// Returns a list of human-readable problems; empty means the page follows pages/STYLE.md.
const FORBIDDEN_ATTRS = /\s(stroke|fill|style|id|href|xlink:href|on\w+)\s*=/i;
const FORBIDDEN_TAGS = /<\s*(script|text|image|use|foreignObject|linearGradient|radialGradient|style|a)\b/i;

export function staticProblems(page) {
  const out = [];
  if (!page || typeof page.title !== 'string' || !page.title.trim()) return ['missing title'];
  if (typeof page.art !== 'string' || !page.art.trim()) return ['missing art'];
  if (page.id !== undefined && !/^[a-z0-9-]{1,40}$/.test(page.id)) out.push('id must be lowercase letters, digits and dashes');
  const attr = page.art.match(FORBIDDEN_ATTRS);
  if (attr) out.push(`forbidden attribute "${attr[1]}"`);
  const tag = page.art.match(FORBIDDEN_TAGS);
  if (tag) out.push(`forbidden element <${tag[1]}>`);
  for (const m of page.art.matchAll(/data-n="([^"]*)"/g)) {
    const n = Number(m[1]);
    if (!Number.isInteger(n) || n < 1 || n > 10) { out.push(`data-n="${m[1]}" is not 1-10`); break; }
  }
  const names = [...page.art.matchAll(/data-p="([^"]*)"/g)].map((m) => m[1]);
  const dupe = names.find((n, i) => names.indexOf(n) !== i);
  if (dupe) out.push(`data-p="${dupe}" is used twice`);
  return out;
}
