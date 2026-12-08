import type { Part } from './modular/assembly';
import { box } from './platform-primitives';

export function wagonCoupling(): Part['shapes'] {
  return [box(-0.04, -0.11, 0.94, 0.08, 0.22, 0.2, 0x353d33)];
}
