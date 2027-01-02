import { validSupplyGoal } from '../simulation/supply-goal';
import { slagPitGoal } from '../simulation/slag-pit';
import { workshopGoal, workshopKind } from '../simulation/workshop-goal';
import { operatingRuns } from '../simulation/operating-runs';
import { SIGNAL_STOP_DISTANCE } from '../simulation/stop-distance';
import type { Consist, GameState, Signal } from '../shared/types';
import { locate, occupancy } from '../simulation/track';
import { shape } from './save-shape';
import { pullOutZones } from '../simulation/pull-out-zones';
import { validateUncoupling } from './save-uncoupling';
import { transferConsists } from './save-transfers';
import { portalById, withinZone } from '../simulation/portals';
import { validTrainRun } from '../simulation/train-numbers';

type SignalWait = NonNullable<Consist['signalWait']>;

function serviceConsists(s: GameState) {
  return [
    ...operatingRuns(s).map((r) => r.consistId),
    ...transferConsists(s),
  ].filter((id) => id !== undefined);
}

function invalidOffstage(s: GameState, c: Consist) {
  return (
    !s.network.portals.some((p) => p.id === c.offstage) ||
    c.target !== null ||
    c.speed !== 0 ||
    c.acceleration !== 0 ||
    c.plan ||
    c.service ||
    c.signalWait ||
    c.reverseGoal ||
    s.reservations.some((r) => r.consistId === c.id)
  );
}

function validateOffstage(s: GameState, c: Consist) {
  if (c.offstage === undefined) return;
  if (invalidOffstage(s, c))
    throw Error('Ungültiger Verband außerhalb der Betriebsstelle.');
  const portal = portalById(s.network, c.offstage);
  const parts = occupancy({ ...s, consists: [{ ...c, offstage: undefined }] });
  if (parts.some((o) => !withinZone(portal, o)))
    throw Error('Außengrenze noch nicht vollständig geräumt.');
  const locomotive = c.vehicleIds.some(
    (id) => s.vehicles[id].kind === 'locomotive',
  );
  const link = portal.link;
  const pickup =
    c.vehicleIds.length === 1 &&
    link.kind === 'virtual' &&
    s.purchases.some(
      (p) => p.id === c.vehicleIds[0] && p.pickup === link.neighbourId,
    );
  if (locomotive && !pickup && !serviceConsists(s).length)
    throw Error('Unbekannter externer Verband.');
}

function invalidGoal(s: GameState, c: Consist, goal: Consist['journey']) {
  return (
    !shape(goal, { edgeId: '', distance: 0 }) ||
    !s.network.edges[goal!.edgeId] ||
    goal!.distance < 0 ||
    goal!.distance > s.network.edges[goal!.edgeId].geometry.length ||
    c.offstage ||
    !c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive')
  );
}

function validServiceGoal(
  s: GameState,
  c: Consist,
  journey: Consist['journey'],
) {
  if (!journey || journey.service === undefined) return true;
  if (c.vehicleIds.length !== 1 || c.service) return false;
  const target = journey.final ?? journey;
  if (journey.service === 'deslag') {
    const length = s.vehicles[c.vehicleIds[0]].length;
    return ([1, -1] as const).some((direction) => {
      const pit = slagPitGoal(s.network, length, direction, target.edgeId);
      return (
        pit && target.edgeId === pit.edgeId && target.distance === pit.distance
      );
    });
  }
  if (journey.service === 'repair' || journey.service === 'smokebox')
    return (
      workshopKind(target.edgeId, s.network) === journey.service &&
      workshopGoal(s.network, target.edgeId)?.distance === target.distance
    );
  return validSupplyGoal(
    s,
    s.vehicles[c.vehicleIds[0]],
    journey.service,
    target,
    journey.arrival,
  );
}

function validateJourney(s: GameState, c: Consist) {
  if (
    (c.reverseGoal && Object.hasOwn(c.reverseGoal, 'final')) ||
    !validServiceGoal(s, c, c.journey) ||
    !validServiceGoal(s, c, c.reverseGoal)
  )
    throw Error('Ungültiger Versorgungsauftrag.');
  if (c.journey && invalidGoal(s, c, c.journey))
    throw Error('Ungültiger laufender Fahrauftrag.');
  if (c.journey?.final && invalidGoal(s, c, c.journey.final))
    throw Error('Ungültiges Fahrziel hinter einem Wendepunkt.');
  if (c.reverseGoal && invalidGoal(s, c, c.reverseGoal))
    throw Error('Ungültiges Ziel nach Richtungswechsel.');
}

function invalidSignalWait(
  s: GameState,
  c: Consist,
  w: SignalWait,
  sig: Signal | undefined,
) {
  return (
    !shape(w, { signalId: '', edgeId: '', distance: 0 }) ||
    !sig ||
    sig.kind === 'distant' ||
    !s.network.edges[w.edgeId] ||
    w.distance < 0 ||
    w.distance > s.network.edges[w.edgeId].geometry.length ||
    c.stopReason !== 'signal' ||
    (c.movementMode === 'shunt' && sig.kind === 'semaphore')
  );
}

function validateSignalStop(s: GameState, c: Consist, sig: Signal) {
  const stop = locate(s.network, c.path, c.target ?? c.head);
  const gap = (sig.position.distance - stop.distance) * sig.position.direction;
  if (
    stop.edgeId !== sig.position.edgeId ||
    stop.direction !== sig.position.direction ||
    gap < -1e-5 ||
    gap > SIGNAL_STOP_DISTANCE + 1e-5 ||
    (c.target !== null && Math.abs(gap - SIGNAL_STOP_DISTANCE) > 1e-5)
  )
    throw Error('Signalhalt außerhalb des Haltepunkts.');
}

function validateSignalWait(s: GameState, c: Consist) {
  if (!c.signalWait) return;
  const w = c.signalWait,
    sig = s.network.signals.find((sig) => sig.id === w.signalId);
  if (invalidSignalWait(s, c, w, sig))
    throw Error('Ungültiges Warten vor Signal.');
  validateSignalStop(s, c, sig!);
  if (
    c.target === null &&
    (!c.plan || c.plan.edgeId !== w.edgeId || c.plan.distance !== w.distance)
  )
    throw Error('Warteziel fehlt.');
}

function validateTrain(s: GameState, c: Consist) {
  if (c.train === undefined) return;
  if (
    !shape(c.train, { number: 0, category: '' }) ||
    !validTrainRun(c.train, s) ||
    !serviceConsists(s).includes(c.id)
  )
    throw Error('Ungültige Zugnummer.');
}

function validatePullOut(s: GameState, c: Consist) {
  const p = c.pullOut;
  if (p === undefined) return;
  const zone = pullOutZones(s.network).find((z) => z.signalId === p.signalId);
  const edge = shape(p, PULL_OUT) && s.network.edges[p.edgeId];
  if (
    !zone ||
    !edge ||
    zone.markerId !== p.markerId ||
    p.distance < 0 ||
    p.distance > edge.geometry.length ||
    c.movementMode !== 'shunt'
  )
    throw Error('Ungültiger Ausziehauftrag.');
}

const PULL_OUT = {
  signalId: '',
  markerId: '',
  edgeId: '',
  distance: 0,
  requested: false,
};

export function validateConsistStates(s: GameState) {
  for (const c of s.consists) {
    validateTrain(s, c);
    validateOffstage(s, c);
    validateJourney(s, c);
    validateSignalWait(s, c);
    validatePullOut(s, c);
    validateUncoupling(s, c);
    validateWaitingFor(s, c);
  }
}

function validateWaitingFor(s: GameState, c: Consist) {
  if (c.waitingFor === undefined) return;
  if (
    typeof c.waitingFor !== 'string' ||
    !c.journey ||
    c.waitingFor === c.id ||
    !s.consists.some((x) => x.id === c.waitingFor)
  )
    throw Error('Ungültiger Wartegrund im Verband.');
}
