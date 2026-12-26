# paintBrush

An offline colouring book for children aged 2–9. It runs as a Chrome extension and, from the same
source, as an installable web app for tablets and phones. No accounts, no ads, no tracking, no
network requests, no dependencies.

## What it does

- **180 colouring pages** in three age bands (2–3, 4–6, 7–9), 60 each, drawn as SVG.
- **Tap to fill** with 50 crayons (bright, soft, metallic, gradient), or **draw freehand** with a brush in three sizes. The eraser works for both.
- **Colour by number** with a designed colour key per drawing; a part only accepts its own crayon.
- **Stickers**, including a silly set (glasses, hats, moustaches).
- **Fun**: characters' eyes follow the finger, parts pop when coloured, the picture dances when finished, and "Surprise me!" colours the page at random.
- **Colour your own picture**: upload a line drawing and it becomes a fill-and-brush page, processed entirely on the device.
- **Keeping work**: auto-save, undo that survives closing the tab, PNG export, print (coloured or blank), and a backup file you can restore on another device.
- **For grown-ups**: parent lock with an optional PIN, sound switch, language (English, Spanish, French, Hindi).
- **Accessibility**: keyboard colouring, screen-reader labels, reduced-motion support.

## Run it

**As an extension:** open `chrome://extensions`, turn on Developer mode, choose *Load unpacked* and
pick this folder. Click the toolbar icon.

**As a web app:** `npm run serve` and open <http://127.0.0.1:8080/>. To publish, run `npm run build`
and host the `dist/web/` folder on any static host over HTTPS; it can then be installed to a home
screen and works offline.

## Develop

Requires Node 20+ and, for the art tools, Chrome or Chromium (set `CHROME_PATH` if it is not found).
There is nothing to install.

| Command | What it does |
|---|---|
| `npm run verify` | Everything below except build: run before every commit |
| `npm run check` | Scripts parse, files within the 300-line limit, HTML references exist |
| `npm test` | Unit tests (`tools/*.test.mjs`, Node's built-in runner) |
| `npm run lint:art` | Renders every page in headless Chrome and checks it against `pages/STYLE.md` |
| `npm run preview -- pages/4-6/farm.js out.png [--colors]` | Contact sheet of one art file, optionally with its colour key |
| `npm run build` | `dist/paintbrush-<version>.zip` (Web Store) and `dist/web/` (static site) |
| `npm run release:patch` | Bump the version everywhere, then build |

CI (`.github/workflows/ci.yml`) runs check, tests, art lint and build on every push and pull request.

## Layout

```
book.html / book.js     the colouring book
studio.html / studio.js "Colour your own picture"
js/                     modules (see the comment at the top of each file)
js/lang/                translations; en.js is the source
pages/<age>/*.js        the drawings; pages/STYLE.md is the art guide
tools/                  build, lint, preview, tests
sw.js, manifest.webmanifest, precache.json   web-app offline support (precache.json is generated)
```

## How saving works

Each page is stored under its own key (`pg:<age>/<page id>`) as fills by part, stickers, brush
strokes and a short undo history; settings, progress and uploaded pictures have their own keys.
`js/store.js` picks `chrome.storage.local` in the extension and IndexedDB on the web. Writes are
batched, and a failed write shows a message and is retried rather than lost silently.

Saved colours are keyed by each colourable part's position among colourable parts, so adding detail
lines to a drawing is safe. When a published drawing is genuinely redrawn, bump its `rev` (see
`pages/STYLE.md`) so children who coloured the old version get a clean page instead of scrambled colours.

## Adding a language

Copy `js/lang/en.js` to `js/lang/<code>.js`, translate the values, add the code to `LANGS` and
`LOADERS` in `js/i18n.js`. `npm test` fails until every string, crayon name and page title is present.

## Privacy

See `privacy.html`. The short version: nothing a child makes ever leaves the device.
