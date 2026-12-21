import { defaultStation } from '../../shared/district';
import { useSyncExternalStore } from 'react';
import { ACTIONS } from './actions';
import type { ShortcutAction } from './actions';

const STORAGE_KEY = 'ironjunction.keybindings';
type Overrides = Record<string, string[]>;

function load(): Overrides {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Overrides) : {};
  } catch {
    return {};
  }
}

let overrides: Overrides = load();
let capturing = false;
const listeners = new Set<() => void>();

function persist(next: Overrides) {
  overrides = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
}

function bindingId(action: ShortcutAction) {
  return action.station && action.station !== defaultStation
    ? action.station + '/' + action.id
    : action.id;
}
export function keysFor(action: ShortcutAction) {
  return overrides[bindingId(action)] ?? action.keys;
}

export function conflictingActions(action: ShortcutAction, key: string) {
  return ACTIONS.filter(
    (other) =>
      other.id !== action.id &&
      (!action.station || !other.station || action.station === other.station) &&
      other.context === action.context &&
      keysFor(other).includes(key),
  );
}

export function bindKey(action: ShortcutAction, key: string) {
  const next: Overrides = { ...overrides, [bindingId(action)]: [key] };
  for (const other of conflictingActions(action, key))
    next[bindingId(other)] = keysFor(other).filter((k) => k !== key);
  persist(next);
}

export function resetBinding(action: ShortcutAction) {
  const next = { ...overrides };
  delete next[bindingId(action)];
  persist(next);
}

export function resetAllBindings() {
  persist({});
}

export function setCapturing(value: boolean) {
  capturing = value;
}

export function isCapturing() {
  return capturing;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useBindings() {
  return useSyncExternalStore(subscribe, () => overrides);
}
