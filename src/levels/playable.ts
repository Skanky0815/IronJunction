import { levelData, stationLevels, type StationKey } from './catalog';

export function isPlayable(id: StationKey, preview = __TEST_LEVELS__) {
  return preview || !levelData(id).menu.unfinished;
}

export function playableLevels(preview = __TEST_LEVELS__) {
  return stationLevels.filter((l) => preview || !l.menu.unfinished);
}
