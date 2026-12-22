import type { StationKey } from '../../src/shared/district';
import type { GameState } from '../../src/shared/types';
import { startStation } from '../../src/simulation/district';

const built = new Map<string, GameState>();

export function freshStation(id: StationKey, fixed = true): GameState {
  const key = `${id}:${fixed}`;
  if (!built.has(key)) built.set(key, startStation(id, fixed));
  return structuredClone(built.get(key)!);
}

export const freshWesthafen = () => freshStation('westhafen');
