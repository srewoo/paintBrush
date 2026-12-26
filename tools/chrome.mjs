// Finds a Chrome/Chromium binary for the headless art tools (lint, preview) on macOS, Linux and Windows.
// Override with the CHROME_PATH environment variable.
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const CANDIDATES = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ],
  win32: [
    `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  ],
  linux: ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'],
};

function onPath(name) {
  try {
    return execFileSync('which', [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null;
  } catch {
    return null;
  }
}

export function chromePath() {
  const fromEnv = process.env.CHROME_PATH;
  if (fromEnv) {
    if (!existsSync(fromEnv)) throw new Error(`CHROME_PATH points to a missing file: ${fromEnv}`);
    return fromEnv;
  }
  for (const c of CANDIDATES[process.platform] ?? CANDIDATES.linux) {
    const found = c.includes('/') || c.includes('\\') ? (existsSync(c) ? c : null) : onPath(c);
    if (found) return found;
  }
  throw new Error('Chrome/Chromium not found. Install it or set CHROME_PATH to the browser binary.');
}

// Flags that make headless Chrome work in CI containers as well as on a laptop.
export const HEADLESS = ['--headless', '--disable-gpu', '--no-sandbox', '--hide-scrollbars'];

// Runs headless Chrome with its own throwaway profile (several runs at once otherwise fight over the
// default one and crash). The browser sometimes finishes its work but fails to exit, or dies part-way:
// a run is given `timeout` ms, counts as done if `done()` says the output is there, and is otherwise
// tried once more. Returns stdout.
const QUIET = ['--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-sync'];

export function runChrome(args, { timeout = 90_000, done = () => false } = {}) {
  const attempt = () => execFileSync(chromePath(), [...HEADLESS, ...QUIET, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'paintbrush-chrome-'))}`, ...args],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024, timeout, killSignal: 'SIGKILL' });
  for (let tries = 0; ; tries++) {
    try {
      return attempt();
    } catch (err) {
      if (done()) return err.stdout ?? '';
      if (err.code === 'ENOENT' || tries >= 1) throw err;
    }
  }
}
