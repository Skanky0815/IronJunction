import type { GameState } from '../shared/types';
import type { TestLevel } from './kit';

type LevelModule = {
  level?: TestLevel;
  levels?: () => TestLevel[];
  resolveLevel?: (id: string) => TestLevel | undefined;
};

const modules = import.meta.glob<LevelModule>('./levels/*.ts', {
  eager: true,
});

export function testLevels(): TestLevel[] {
  return Object.values(modules)
    .flatMap((m) => [...(m.level ? [m.level] : []), ...(m.levels?.() ?? [])])
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function findTestLevel(id: string) {
  const listed = testLevels().find((level) => level.id === id);
  return (
    listed ??
    Object.values(modules)
      .map((m) => m.resolveLevel?.(id))
      .find(Boolean)
  );
}

export function isTestLevel(id: string) {
  return !!findTestLevel(id);
}

export function buildTestLevel(id: string): GameState {
  const level = findTestLevel(id);
  if (!level) throw Error(`Unbekannte Testebene: ${id}`);
  return level.build();
}
