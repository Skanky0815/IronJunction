import type { Network, Signal } from '../shared/types';
import { point, assemblyAnchor } from './modular/assembly';
import { groundSignalParts } from './ground-signal-model';
import { distantStructure } from './distant-signal-model';
import { semaphoreStructure, turnSignalParts } from './semaphore-model';
import {
  groundSignalPlacement,
  mainSignalPlacement,
  distantSignalPlacement,
} from './signal-placement';

export function signalWirePlacement(n: Network, s: Signal) {
  const placement =
    s.kind === 'semaphore'
      ? mainSignalPlacement(n, s)
      : s.kind === 'distant'
        ? distantSignalPlacement(n, s)
        : groundSignalPlacement(n, s);
  const parts = signalParts(n, s, placement.yaw);
  const at = (name: string) => {
    const p = assemblyAnchor(
      parts,
      s.kind === 'ground' ? 'foot' : 'foundation',
      name,
    )!;
    return point(placement.ground.x + p.x, placement.ground.y + p.y, p.z);
  };
  return { ports: [at('wireIn'), at('wireOut')], approach: at('wireApproach') };
}

function signalParts(n: Network, s: Signal, yaw: number) {
  return s.kind === 'ground'
    ? groundSignalParts(groundSignalPlacement(n, s).variant, yaw)
    : turnSignalParts(
        s.kind === 'distant'
          ? distantStructure()
          : semaphoreStructure(s.arms ?? 2),
        yaw,
      );
}
