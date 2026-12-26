// Fast static checks that need no browser: every script parses, files stay within the size limit,
// and the pages reference only files that exist. Usage: npm run check
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const MAX_LINES = 300;
// Drawings and translation tables are data, not logic, so they are exempt from the line limit.
const DATA = /^(pages|js\/lang)\//;
const problems = [];

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const rel = dir ? `${dir}/${name}` : name;
    if (/^(node_modules|dist|store|brag-output|\.)/.test(name)) return [];
    return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

const all = walk('');
for (const file of all.filter((f) => /\.(m?js)$/.test(f))) {
  try {
    execFileSync(process.execPath, ['--check', join(root, file)], { stdio: 'pipe' });
  } catch (err) {
    problems.push(`${file}: does not parse\n${err.stderr}`);
  }
  const lines = readFileSync(join(root, file), 'utf8').split('\n').length;
  if (lines > MAX_LINES && !DATA.test(file)) problems.push(`${file}: ${lines} lines (limit ${MAX_LINES})`);
}
for (const file of all.filter((f) => /\.html$/.test(f))) {
  const html = readFileSync(join(root, file), 'utf8');
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) {
    if (!existsSync(join(root, ref))) problems.push(`${file}: missing ${ref}`);
  }
}
for (const manifest of ['manifest.json', 'manifest.webmanifest']) JSON.parse(readFileSync(join(root, manifest), 'utf8'));

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`check: ${all.length} files OK`);
