import { manualExitPortal } from './service-portals';
import { neighbourAtPortal } from './neighbours';
import { beginStop } from './passenger-exchange';
import { holdForDoors } from './passenger-doors';
import type { ManualTrip } from './operating-runs';
import { leave, moveRun, type Movement } from './run-cycle';
import { stateLevel } from '../levels/catalog';
import { startConsist } from './station-stock';
import { locate, occupancy, consistLength } from './track';
import type { GameState, Consist } from '../shared/types';
import { applyCommand, emit } from './engine';
import type { Guide } from './level-services';
import { exitGoal, portalById } from './portals';
import { signalAspect } from './signalling';

function passengerTrain(s: GameState, guide: Guide, c: Consist) {
  return (
    c.vehicleIds[0] === guide.engine &&
    c.movementMode === 'train' &&
    c.vehicleIds.length === guide.coaches + 1 &&
    c.vehicleIds.slice(1).every((id) => s.vehicles[id].kind === 'coach')
  );
}

export function manualRun(s: GameState, trip: ManualTrip) {
  moveRun(s, trip, 0, (c) => manualMovement(s, trip, c));
}
export function manualMovement(
  s: GameState,
  trip: ManualTrip,
  c: Consist,
): Movement {
  const { guide } = trip;
  return {
    observe: (front) => branchTrain(s, guide, c, front),
    proceed: (front) => manualExit(s, guide, c, front),
  };
}
function manualExit(
  s: GameState,
  guide: Guide,
  c: Consist,
  front: ReturnType<typeof locate>,
) {
  if (
    s.paused ||
    s.interlockingMode !== 'manual' ||
    !passengerTrain(s, guide, c)
  )
    return;
  if (front.direction !== guide.direction) return;
  const portal = manualExitPortal(s.network, guide);
  leave(s, c, front, {
    portal: portal.id,
    manual: true,
    drive: (goal) => dispatchManual(s, guide, c, front, goal),
    complete: () =>
      emit(
        s,
        `Der Personenzug hat ${s.network.stations![0].name} Richtung ${neighbourAtPortal(s.network, portal.id).name} verlassen.`,
        'success',
      ),
  });
}
function dispatchManual(
  s: GameState,
  guide: Guide,
  c: Consist,
  front: ReturnType<typeof locate>,
  goal: ReturnType<typeof exitGoal>,
) {
  if (
    front.edgeId !== guide.platform ||
    signalAspect(s, guide.signal) !== 'proceed'
  )
    return;
  const { lineId } = manualExitPortal(s.network, guide);
  const line = s.lineBlocks.find((l) => l.id === lineId);
  if (line?.direction !== 'outbound' || !line.accepted.includes(c.id)) return;
  applyCommand(s, { type: 'driveTo', consistId: c.id, ...goal }, true);
  holdForDoors(s, c);
}

function branchTrain(
  s: GameState,
  guide: Guide,
  c: Consist,
  p: ReturnType<typeof locate>,
) {
  const trip = s.guideTimes;
  if (!trip || trip.departure !== undefined) return;
  if (p.edgeId !== guide.platform) return;
  if (
    !c.speed &&
    p.direction !== guide.direction &&
    trip.arrival === undefined
  ) {
    trip.arrival = s.time;
    beginStop(s, c, 'passenger');
  }
  if (
    trip.arrival !== undefined &&
    passengerTrain(s, guide, c) &&
    p.direction === guide.direction
  )
    holdForDoors(s, c);
  if (c.speed && p.direction === guide.direction && c.movementMode === 'train')
    trip.departure = s.time;
}

export function manualDeparture(s: GameState, guide: Guide) {
  const c = s.consists.find((c) => c.vehicleIds.includes(guide.engine));
  if (!c || c.offstage || c.movementMode !== 'train') return [];
  const p = locate(s.network, c.path, c.head);
  if (p.edgeId !== guide.platform || p.direction !== guide.direction) return [];
  return [
    {
      lineId: manualExitPortal(s.network, guide).lineId,
      consistId: c.id,
      visit: 1,
    },
  ];
}

export function startManual(s: GameState, guide: Guide) {
  s.guideTimes = {};
  const c = s.consists.find((c) => c.vehicleIds.includes(guide.engine));
  if (!c) return;
  if (c.offstage) {
    const spec = stateLevel(s)?.stock.trains.find((t) =>
      t.units.some((v) => v.id === guide.engine),
    );
    if (!spec) return;
    const { path, head, status } = startConsist(s.network, spec, true);
    const length = consistLength(s, c);
    if (head < length || occupancy(s).some((p) => p.edgeId === path[0].edgeId))
      return;
    delete c.offstage;
    Object.assign(c, { path, head, status, movementMode: 'train' });
  }
  startManualBlock(s, guide, c);
}
function startManualBlock(s: GameState, guide: Guide, c: Consist) {
  const front = locate(s.network, c.path, c.head);
  const portal =
    front.direction === guide.direction
      ? manualExitPortal(s.network, guide)
      : portalById(s.network, guide.portal);
  const line = s.lineBlocks.find((l) => l.id === portal.lineId)!;
  if (c.movementMode !== 'train' || front.edgeId !== portal.position.edgeId)
    return;
  if (front.direction === guide.direction) {
    line.direction = 'outbound';
    line.block = { kind: 'outgoing', consistId: c.id, label: guide.outbound };
    return;
  }
  line.direction = 'inbound';
  line.block = { kind: 'incoming', consistId: c.id, label: guide.inbound };
}
