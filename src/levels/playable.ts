import { menuAvailable } from './menu-availability';
import { levelData, stationLevels, type StationKey } from './catalog';

export function isPlayable(id: StationKey, preview = __TEST_LEVELS__) {
  return menuAvailable(levelData(id).menu, preview);
}

export function playableLevels(preview = __TEST_LEVELS__) {
  return stationLevels.filter((l) => menuAvailable(l.menu, preview));
}
