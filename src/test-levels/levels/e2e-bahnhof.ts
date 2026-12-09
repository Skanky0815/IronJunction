import { passengerPeopleGameSetup } from '../../review/compartment-coach-game-setup';
import { stateSubset } from '../kit-subset';
import type { TestLevel } from '../kit';

export const STATION_TRACKS = ['g1x', 'g0', 'g1', 'g1e'];

function build() {
  const s = stateSubset(passengerPeopleGameSetup(), STATION_TRACKS);
  delete s.counterPassenger;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-bahnhof',
  title: { name: 'Bahnhof', kind: 'Bahnsteig mit Reisenden am Personenzug' },
  build,
};
