import { levelData } from '../../levels/catalog';
import { defaultStation, isStationKey } from '../../shared/district';
import type { Region } from './regions';
import { testLevelTitle } from '../../test-levels/catalog';
import type { SceneTitle } from '../../test-levels/catalog';
import { requestedLevel, tutorialActive } from '../../test-levels/requested';

type RegionalScene = SceneTitle & { region: Region };

export { tutorialActive };
export function currentScene(): RegionalScene {
  const id = requestedLevel();
  const level = levelData(isStationKey(id) ? id : defaultStation);
  const region = level.menu.region;
  if (__TEST_LEVELS__ && id && !isStationKey(id)) {
    const title = testLevelTitle(id);
    if (title) return { ...title, region };
  }
  return {
    name: level.station.name,
    kind: tutorialActive() ? 'Tutorial' : level.kind,
    region,
  };
}
