import { testLevels } from './levels';
import type { SceneTitle } from './kit';

export type { SceneTitle };

export function testLevelTitles(): [string, SceneTitle][] {
  return testLevels().map((level) => [level.id, level.title]);
}

export function testLevelTitle(id: string) {
  return testLevels().find((level) => level.id === id)?.title;
}
