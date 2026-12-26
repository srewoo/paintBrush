// Build both homes of the app from the same source:
//   dist/paintbrush-<version>.zip  the Chrome Web Store upload (extension)
//   dist/web/                      a static site to host anywhere; installable and offline on tablets
// Also keeps manifest.json and sw.js on package.json's version, and writes precache.json (the list of
// files the offline copy stores). Usage: npm run build (or npm run release:patch).
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, statSync, cpSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const SHARED = ['book.html', 'book.css', 'book.js', 'tools.css', 'art.css', 'privacy.html', 'studio.html', 'studio.css', 'studio.js', 'icons', 'js', 'pages'];
const EXTENSION = ['manifest.json', 'background.js', ...SHARED];
const WEB = ['index.html', 'manifest.webmanifest', 'sw.js', 'precache.json', ...SHARED];
const SKIP = /(\.DS_Store|\.md)$/;

const { version } = JSON.parse(readFileSync(`${root}package.json`, 'utf8'));
// Chrome only accepts 1-4 dot-separated integers (no "-beta" style suffixes).
if (!/^\d+(\.\d+){0,3}$/.test(version)) throw new Error(`package.json version "${version}" is not a valid Chrome extension version`);

// Edit just the version field so each file's hand formatting is kept.
function syncVersion(file, field) {
  const path = `${root}${file}`;
  const text = readFileSync(path, 'utf8');
  if (!field.test(text)) throw new Error(`No version found in ${file}`);
  const synced = text.replace(field, `$1${version}$2`);
  if (synced !== text) writeFileSync(path, synced);
}
syncVersion('manifest.json', /("version"\s*:\s*")[^"]*(")/);
syncVersion('sw.js', /(const VERSION = ')[^']*(')/);

function walk(entry) {
  const path = join(root, entry);
  if (!statSync(path).isDirectory()) return SKIP.test(entry) ? [] : [entry];
  return readdirSync(path).sort().flatMap((name) => walk(`${entry}/${name}`));
}

const missing = [...new Set([...EXTENSION, ...WEB])].filter((f) => f !== 'precache.json' && !existsSync(`${root}${f}`));
if (missing.length) throw new Error(`Missing files: ${missing.join(', ')}`);

// Everything the web app needs offline (precache.json itself is fetched fresh by the service worker).
const files = WEB.filter((f) => !['sw.js', 'precache.json'].includes(f)).flatMap(walk);
writeFileSync(`${root}precache.json`, `${JSON.stringify({ version, files }, null, 1)}\n`);

mkdirSync(`${root}dist`, { recursive: true });
const zip = `dist/paintbrush-${version}.zip`;
rmSync(`${root}${zip}`, { force: true });
execFileSync('zip', ['-rq', zip, ...EXTENSION, '-x', '*.DS_Store', '-x', '*.md'], { cwd: root, stdio: 'inherit' });

const web = `${root}dist/web`;
rmSync(web, { recursive: true, force: true });
mkdirSync(web, { recursive: true });
for (const entry of WEB) cpSync(`${root}${entry}`, `${web}/${entry}`, { recursive: true, filter: (src) => !SKIP.test(src) });

console.log(`Built ${zip} and dist/web/ (${files.length} files, version ${version})`);
