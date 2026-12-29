import type { Point } from '../shared/types';

export type LineStop = {
  at: Point;
  name: 'tongue' | 'arm' | 'wire' | 'handBranch' | 'handStraight';
};
type Listener = (stop: LineStop) => void;
const listeners = new Set<Listener>();

export function onLineStop(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function lineStop(name: LineStop['name'], at: Point) {
  for (const listener of listeners) listener({ name, at });
}
