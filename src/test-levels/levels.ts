import type { GameState } from '../shared/types';
import type { TestLevel } from './kit';

type LevelModule = { level?: TestLevel; levels?: () => TestLevel[] };

const modules = import.meta.glob<LevelModule>('./levels/*.ts', {
  eager: true,
});

export function testLevels(): TestLevel[] {
  return Object.values(modules)
    .flatMap((m) => [...(m.level ? [m.level] : []), ...(m.levels?.() ?? [])])
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function isTestLevel(id: string) {
  return testLevels().some((level) => level.id === id);
}

export function buildTestLevel(id: string): GameState {
  const level = testLevels().find((l) => l.id === id);
  if (!level) throw Error(`Unbekannte Testebene: ${id}`);
  return level.build();
}
