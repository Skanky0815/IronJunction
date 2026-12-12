import type { GameState, Consist, TransferTrip } from '../../shared/types';
import { stationById } from '../../simulation/neighbour-stock';
import { offstageAt, portalById } from '../../simulation/portals';
import { directionOf, nextTrain } from '../../simulation/transfer-depart';
import {
  approveReport,
  returnFormation,
} from '../../simulation/transfer-formation';
import { provideAtNeighbour } from '../../simulation/transfer-run';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { createWorld } from '../../simulation/world';
import type { TestLevel } from '../kit';

export function returnState() {
  const s = createWorld();
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  const pwg = wagonVehicle(
    wagonClasses.find((v) => v.key === 'pwg')!,
    {
      id: 'formation-pwg',
      number: 'Pwg 4021',
      owner: s.vehicles['lok-01'].owner,
    },
  );
  s.vehicles[pwg.id] = pwg;
  c.vehicleIds.push(pwg.id);
  const trip = arrivedTrip(s, c, pwg.id);
  s.transfers.trips.push(trip);
  provideAtNeighbour(s, trip);
  s.interlockingMode = 'automatic';
  s.paused = true;
  return s;
}

function arrivedTrip(s: GameState, c: Consist, pwgId: string): TransferTrip {
  const portalId = stationById(s.network, 'lindenau')!.portalIds[0];
  Object.assign(c, offstageAt(portalById(s.network, portalId)));
  const direction = directionOf(s, portalId);
  c.train = nextTrain(s, c, direction);
  const route = { locomotiveId: 'lok-01', neighbourId: 'lindenau' };
  const report = returnFormation(s, route, [pwgId]);
  const formation = approveReport(report, {
    ...report,
    acceptViolations: true,
  });
  return {
    ...route,
    id: 'uebergabe-1',
    consistId: c.id,
    portalId,
    direction,
    train: c.train,
    phase: 'arrived',
    offered: false,
    waitReason: '',
    orderedAt: s.time,
    departedAt: s.time,
    arrivedAt: s.time,
    returnAt: null,
    formation: { ...formation, settled: true },
  };
}

export const level: TestLevel = {
  id: 'e2e-rueckfahrt',
  title: { name: 'Testebene', kind: 'Rückfahrt aus Lindenau' },
  build: returnState,
};
