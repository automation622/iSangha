import { Platform } from 'react-native';

const CSS = `
:root { --isg-bg: #F3F5FD; --isg-accent: #3B6FD9; color-scheme: light dark; }
html, body, #root { height: 100%; background: var(--isg-bg, #F3F5FD); }
body { margin: 0; background: var(--isg-bg, #F3F5FD); overscroll-behavior: none;
       -webkit-font-smoothing: antialiased; -webkit-tap-highlight-color: transparent; }
::selection { background: color-mix(in srgb, var(--isg-accent) 24%, transparent); }
[data-isg-frame] * { scrollbar-width: none; }
[data-isg-frame] *::-webkit-scrollbar { display: none; }
input, textarea { caret-color: var(--isg-accent); }
`;

export function GlobalWebStyles() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return null;
  let el = document.getElementById('isg-global-style');
  if (!el) {
    el = document.createElement('style');
    el.id = 'isg-global-style';
    el.textContent = CSS;
    document.head.appendChild(el);
  }
  return null;
}