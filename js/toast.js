// A short message at the bottom of the screen (saving problems, hints). One at a time.
let node = null;
let timer = 0;

export function toast(text, { warn = false, ms = 4000 } = {}) {
  if (!node) {
    node = document.createElement('div');
    node.className = 'toast';
    node.setAttribute('role', 'status');
    document.body.append(node);
  }
  node.textContent = text;
  node.classList.toggle('warn', warn);
  node.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => node.classList.remove('show'), ms);
}
