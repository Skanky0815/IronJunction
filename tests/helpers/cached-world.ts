import type { GameState } from '../../src/shared/types';
import type * as World from '../../src/simulation/world';

export function cachedWorld(actual: typeof World): typeof World {
  const cache = new Map<string, GameState>();
  const memo = (key: string, build: () => GameState) => {
    if (!cache.has(key)) cache.set(key, build());
    return structuredClone(cache.get(key)!);
  };
  return {
    ...actual,
    createWorld: () => memo('createWorld', actual.createWorld),
    initializeLevel: (level, fixed, linked, region) =>
      linked || region
        ? actual.initializeLevel(level, fixed, linked, region)
        : memo(`${level.id}:${fixed}`, () =>
            actual.initializeLevel(level, fixed),
          ),
  };
}
