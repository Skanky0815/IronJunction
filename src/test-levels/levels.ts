import type { GameState } from '../shared/types';
import type { TestLevel } from './kit';

const modules = import.meta.glob<{ level: TestLevel }>('./levels/*.ts', {
  eager: true,
});

export function testLevels(): TestLevel[] {
  return Object.values(modules)
    .map((m) => m.level)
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
