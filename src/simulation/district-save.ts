import { stations, type DistrictStates } from '../shared/district';
import type { GameState } from '../shared/types';

export function districtSnapshot(
  states: DistrictStates,
  s: GameState,
): GameState {
  const neighbours = { ...states } as Partial<DistrictStates>;
  delete neighbours[s.district!.station];
  return { ...s, neighbours };
}

export function unpackDistrict(s: GameState) {
  const { station, journeys, branch, plan } = s.district!;
  const states = { ...s.neighbours, [station]: s } as DistrictStates;
  delete s.neighbours;
  for (const [key] of stations) {
    states[key].district = { station: key, journeys, branch, plan };
    if (key !== station) states[key].paused = false;
  }
  return states;
}
