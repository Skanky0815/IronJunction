import { stateLevel } from '../levels/catalog';
import { startConsist } from './station-stock';
import type { GameState } from '../shared/types';
import { initializeLevel } from './world';
import { stationDefinition } from './world-stations';
import { defaultStation } from '../shared/district';
export { LINE_SLOTS as FIXED_TIMETABLE } from './district-plan';
export { startTimetable } from './service-program';
export function parkShunterInShed(s: GameState) {
  const train = stateLevel(s)?.stock.trains.find((t) => t.fixedPosition);
  if (!train) return;
  const c = s.consists.find((x) => x.id === train.id);
  if (!c) return;
  const { path, head, status } = startConsist(s.network, train, true);
  Object.assign(c, { path, head, status });
}
export const falkenriedLevel = () => stationDefinition(defaultStation);
export function createGame(): GameState {
  return initializeLevel(falkenriedLevel(), true);
}
