import { stationHalt } from '../../simulation/station-arrival';
import { consistLength } from '../../simulation/track';
import { replenish } from '../../simulation/locomotive-classes';
import { localPickups, VISIT_ENGINE } from '../../simulation/collection-plan';
import { tickTransfers } from '../../simulation/transfer-run';
import { receivingYard } from '../../simulation/port-yard';
import type { GameState } from '../../shared/types';
import { recordArrival } from '../../simulation/timetable';
import { parked } from '../../simulation/level-kit';
import type { TestLevel } from '../kit';
import { startRegion } from '../../simulation/region-start';
import { advanceDistrictFreight } from '../../simulation/district-freight';
import { operatingRegion } from '../../levels/regions';

function districtOffer() {
  const s = startRegion('westhafen', false);
  s.time = s.region!.district!.trains[0].calls.at(-2)!.time;
  advanceDistrictFreight(s, s);
  tickTransfers(s);
  return s;
}
function placeArrival(s: GameState, index: number) {
  const t = s.region!.district!.trains[index];
  const trip = s.transfers.trips.find(
    (x) => x.locomotiveId === t.visit!.locomotiveId,
  )!;
  const c = s.consists.find((x) => x.id === trip.consistId)!;
  const direction = trip.direction === 'west' ? 1 : -1;
  const { preferred, halt } = receivingYard(s);
  const edgeId = preferred[index];
  const line = s.lineBlocks.find((l) =>
    l.offers.some((o) => o.consistId === c.id),
  );
  if (line) line.offers = line.offers.filter((o) => o.consistId !== c.id);
  delete c.offstage;
  c.path = [{ edgeId, direction }];
  c.head = s.network.edges[edgeId].geometry.length - halt;
  trip.phase = 'entering';
  tickTransfers(s);
  advanceDistrictFreight(s, s);
}
export function afterImports(id: 'westhafen' | 'falkenried', fixed = true) {
  const s = startRegion(id, fixed);
  for (const [i, train] of s.region!.district!.trains.entries()) {
    s.time = train.calls.at(-1)!.time;
    advanceDistrictFreight(s, s);
    if (id === 'westhafen') placeArrival(s, i);
  }
  s.time += operatingRegion(s).distribution.wait + 1;
  advanceDistrictFreight(s, s);
  return s;
}
export function districtReturnPreview(withEngine = true) {
  const s = afterImports('westhafen', false);
  const t = s.region!.district!.trains[0];
  const visit = t.visit!;
  const engine = visit.locomotiveId;
  if (withEngine) {
    replenish(s.vehicles[engine]);
    visit.coal = visit.water = true;
  }
  const van = s.consists.find((c) => c.vehicleIds[0] === engine)!.vehicleIds[1];
  const cars = localPickups(s, t.calls.at(-2)!.station).slice(0, 4);
  const ids = [van, ...cars.map((o) => o.vehicleId)];
  if (withEngine) ids.unshift(engine);
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((id) => !ids.includes(id));
  const train = parked(
    'rueckfahrt',
    ids,
    'g2',
    220,
    withEngine ? 'Bereit zur Rückfahrt' : 'Bereit zur Übergabe',
  );
  train.path[0].direction = -1;
  s.consists.push(train);
  return s;
}
function atStop() {
  const s = afterImports('falkenried');
  const trip = s.transfers.trips.find((t) => t.locomotiveId === VISIT_ENGINE)!;
  const c = s.consists.find((c) => c.id === trip.consistId)!;
  s.time = trip.returnAt!;
  recordArrival(s, 'freight', c);
  delete c.train;
  delete c.offstage;
  Object.assign(
    c,
    parked(c.id, c.vehicleIds, 'g4', 220, 'Bereit zum Wagenwechsel'),
  );
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  return s;
}
function platformTurn() {
  const s = startRegion('westhafen');
  const r = s.scheduledRuns!.find((r) => r.number === 805)!;
  const c = s.consists.find((c) => c.id === r.consistId)!;
  const cars = s.consists.find((c) => c.id === r.coachId)!;
  s.time += 13 * 60;
  r.phase = 'neck';
  c.path = [{ edgeId: 'p4o', direction: 1 }];
  c.head = 60;
  c.train = { category: 'P', number: r.number };
  c.status = 'Lok zieht über die Weiche hinaus';
  cars.path = [{ edgeId: r.track, direction: -1 }];
  cars.head =
    s.network.edges[r.track].geometry.length -
    stationHalt(s.network, r.track, -1).distance -
    consistLength(s, c);
  cars.vehicleIds.reverse();
  for (const [node, branch] of [
    ['sb', 'b1'],
    ['wp4', 'u1p4'],
    ['wu1', 'u1p4'],
  ])
    s.network.switches.find((sw) => sw.nodeId === node)!.active = branch;
  return s;
}
function depotLevels(): TestLevel[] {
  return [
    {
      id: 'region-lokumlauf',
      title: { name: 'Westhafen', kind: 'P 805 · Umsetzen über U1 an P4' },
      build: platformTurn,
    },
    {
      id: 'region-uebergabeloks',
      title: { name: 'Westhafen', kind: 'Übergabeloks · Wagengruppe auf G2' },
      build: () => districtReturnPreview(false),
    },
    {
      id: 'region-dg-rueckfahrt',
      title: { name: 'Westhafen', kind: 'Rückfahrt · Zugbildung auf G2' },
      build: districtReturnPreview,
    },
    {
      id: 'region-dg-einfahrt',
      title: { name: 'Westhafen', kind: 'Dg aus der Westmark · Zugmeldung' },
      build: districtOffer,
    },
  ];
}
export function levels(): TestLevel[] {
  return [
    ...depotLevels(),
    {
      id: 'region-uebergabe',
      title: {
        name: 'Falkenried',
        kind: 'Übergabe · Wagenwechsel auf Gleis 5',
      },
      build: atStop,
    },
    {
      id: 'region-zugbildung',
      title: {
        name: 'Westhafen',
        kind: 'Übergabe · Eingegangene Dg aufteilen',
      },
      build: () => afterImports('westhafen'),
    },
  ];
}
