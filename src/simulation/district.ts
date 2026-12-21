import type { StationKey } from '../shared/district';
import { stationDefinition } from './world-stations';
import { initializeLevel } from './world';
export { stationDefinition };
export function stationAccess(id: StationKey, defaultFixed: boolean) {
  return {
    definition: () => stationDefinition(id),
    start: (fixed = defaultFixed) => startStation(id, fixed),
  };
}
export function startStation(id: StationKey, fixed = true) {
  const s = initializeLevel(stationDefinition(id), fixed);
  s.paused = true;
  return s;
}
