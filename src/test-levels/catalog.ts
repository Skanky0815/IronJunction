import { testLevels } from './levels';
import type { SceneTitle, TestLevel } from './kit';

export type { SceneTitle };

export const E2E_PREFIX = 'e2e-';

function shownTitle(level: TestLevel): SceneTitle {
  if (!level.id.startsWith(E2E_PREFIX)) return level.title;
  return { ...level.title, kind: `E2E · ${level.title.kind}` };
}

export function testLevelTitles(): [string, SceneTitle][] {
  return testLevels().map((level) => [level.id, shownTitle(level)]);
}

export function testLevelTitle(id: string) {
  const level = testLevels().find((l) => l.id === id);
  return level && shownTitle(level);
}
