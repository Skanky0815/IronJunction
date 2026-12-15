import type { Region } from './regions';
import { testLevelTitle } from '../../test-levels/catalog';
import type { SceneTitle } from '../../test-levels/catalog';
import { requestedTestLevel } from '../../test-levels/requested';

type RegionalScene = SceneTitle & { region: Region };

const FALKENRIED: RegionalScene = {
  name: 'Falkenried',
  kind: 'Rangierbahnhof',
  region: 'preussen',
};

export function currentScene(): RegionalScene {
  if (requestedTestLevel() === 'kleinwalde')
    return { name: 'Kleinwalde', kind: 'Endbahnhof', region: 'preussen' };
  const level = __TEST_LEVELS__ ? requestedTestLevel() : null;
  const title = level && testLevelTitle(level);
  return title ? { ...title, region: FALKENRIED.region } : FALKENRIED;
}
