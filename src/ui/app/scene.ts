import { testLevelTitle } from '../../test-levels/catalog';
import type { SceneTitle } from '../../test-levels/catalog';
import { requestedTestLevel } from '../../test-levels/requested';

const FALKENRIED: SceneTitle = { name: 'Falkenried', kind: 'Rangierbahnhof' };

export function currentScene(): SceneTitle {
  const level = __TEST_LEVELS__ ? requestedTestLevel() : null;
  return (level && testLevelTitle(level)) || FALKENRIED;
}
