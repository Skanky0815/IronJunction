const NAMES: Record<string, string> = {
  ' ': 'Space',
  escape: 'Escape',
  arrowup: 'ArrowUp',
  arrowdown: 'ArrowDown',
  arrowleft: 'ArrowLeft',
  arrowright: 'ArrowRight',
  '=': '+',
};
const LABELS: Record<string, string> = {
  Space: 'Leertaste',
  Escape: 'Esc',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
};

export function normalizeKey(event: KeyboardEvent) {
  const key = event.key.toLowerCase();
  return NAMES[key] ?? (key.length === 1 ? key.toUpperCase() : event.key);
}

export function keyLabel(key: string) {
  return LABELS[key] ?? key;
}

export function keysLabel(keys: string[]) {
  return keys.length ? keys.map(keyLabel).join(' / ') : '—';
}

export const BROWSER_KEYS = ['F5', 'F10', 'F11', 'F12'];

export function bindableKey(key: string) {
  return ![
    'Tab',
    'Enter',
    'Shift',
    'Control',
    'Alt',
    'Meta',
    'Escape',
  ].includes(key);
}
