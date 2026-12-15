import type { TestLevel } from '../kit';
import {
  advanceLoading,
  atTimberYard,
  unloading,
} from './e2e-kleinwalde-laden';

export function departureState() {
  const s = unloading();
  advanceLoading(s, 1260);
  atTimberYard(s);
  advanceLoading(s, 1382);
  const [train, covered, open] = s.consists;
  const [engine, ...coaches] = train.vehicleIds;
  train.vehicleIds = [
    engine,
    ...open.vehicleIds,
    ...covered.vehicleIds.toReversed(),
    ...coaches.reverse(),
  ];
  train.path = [{ edgeId: 'platform', direction: -1 }];
  train.head = s.network.edges.platform.geometry.length - 62;
  train.status = 'Bereit zur Ausfahrt';
  s.consists = [train];
  return s;
}

export const level: TestLevel = {
  id: 'e2e-kleinwalde-ausfahrt',
  title: { name: 'Kleinwalde', kind: 'Ausfahrt nach Lindenau' },
  build: departureState,
};
