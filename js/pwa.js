// When the app runs as a plain web page (not as the extension), a service worker keeps a copy of
// every file so it still opens with no connection. Offline support is a bonus: if the browser
// refuses the worker, the app carries on online and says why in the console.
import { isExtension } from './store.js';

export function registerOffline() {
  if (isExtension() || !('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  navigator.serviceWorker.register('sw.js').catch((err) => console.warn('paintBrush: offline copy not available:', err.message));
}
