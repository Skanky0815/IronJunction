import { operation, scheduledPlatforms } from '../levels/regions/operation';
import type { ScheduledRun } from '../shared/scheduled-run';
import type { Command, Consist, GameState } from '../shared/types';
import { dispatchCommand } from './engine-commands';
import { emit } from './engine-events';
import { parked } from './level-kit';
import { tableCrossing } from './line-engine-shed';
import { engineStand, receivingYard } from './port-yard';
import { legRoute } from './journey-turns';
import { reversedCopy } from './journey-reach';
import { limitAhead } from './stop-markers';
import type { Goal } from './engine-guards';
import { stationHalt } from './station-arrival';
import { consistLength, locate, occupancy } from './track';
import { trainLabel } from './train-numbers';
import { lineFor } from './train-services';

export function passengerSiding(s: GameState, r: ScheduledRun) {
  const service = operation(s)?.service;
  if (service?.kind === 'scheduled')
    return service.platforms.sidings?.[r.consistId];
}

function stand(s: GameState, r: ScheduledRun) {
  const siding = passengerSiding(s, r);
  if (!siding) throw Error('Fehlende Abstellung für ' + r.consistId);
  const { edgeId, fromEnd } = siding;
  return {
    edgeId,
    distance: s.network.edges[edgeId].geometry.length - fromEnd,
  };
}

function checkTrack(s: GameState, c: Consist, edgeId: string) {
  const occupied = occupancy(s).some(
    (p) => p.consistId !== c.id && p.edgeId === edgeId,
  );
  const from = locate(s.network, c.path, c.head).edgeId;
  const routes = [
    ...s.reservations,
    ...s.preparedRoutes
      .filter((p) => p.path[0]?.edgeId !== from)
      .map((p) => p.reservation),
  ];
  const locked = routes.some(
    (r) => r.consistId !== c.id && r.sections.some((p) => p.edgeId === edgeId),
  );
  if (occupied || locked)
    throw Error(
      'Gleis ' + edgeId.toUpperCase() + ' für die Rangierfahrt freihalten.',
    );
}

function home(s: GameState, r: ScheduledRun, c: Consist) {
  const loco = passengerSiding(s, r)!.locomotive;
  return 'stall' in loco
    ? engineStand(s, loco.stall, consistLength(s, c), c.id)
    : loco;
}

export function placePassenger(s: GameState, r: ScheduledRun, c: Consist) {
  const { edgeId, distance } = stand(s, r);
  checkTrack(s, c, edgeId);
  const signal = s.network.signals.find(
    (x) => x.position.edgeId === edgeId && x.position.direction === -1,
  );
  if (distance - consistLength(s, c) < (signal?.position.distance ?? 0) + 2)
    throw Error('Abstellung zu kurz zum Ankuppeln für ' + r.consistId);
  const cars = parked(
    c.id + '-wagen',
    c.vehicleIds.splice(1),
    edgeId,
    distance,
    'Wagen für P ' + r.number,
  );
  const goal = home(s, r, c);
  checkTrack(s, c, goal.edgeId);
  if (
    goal.distance < consistLength(s, c) ||
    goal.distance > s.network.edges[goal.edgeId].geometry.length
  )
    throw Error('Zu kurzer Lokstand für ' + c.id);
  r.coachId = cars.id;
  s.consists.push(cars);
  c.path = [{ edgeId: goal.edgeId, direction: 1 }];
  c.head = goal.distance;
  c.movementMode = 'shunt';
}

function command(s: GameState, cmd: Command) {
  dispatchCommand(s, cmd, { automatic: true, prepared: false });
}

export function setHand(s: GameState, node: string, branch: string) {
  const sw = s.network.switches.find((w) => w.nodeId === node)!;
  if (sw.active === branch) return;
  if (!sw.hand || !sw.branches.includes(branch))
    throw Error('Ungültiger Rangierweg');
  command(s, { type: 'switch', switchId: sw.id });
}

function reached(s: GameState, c: Consist, goal: Goal) {
  const front = locate(s.network, c.path, c.head);
  return (
    front.edgeId === goal.edgeId &&
    Math.abs(front.distance - goal.distance) < 0.15
  );
}
function drive(s: GameState, c: Consist, goal: Goal) {
  command(s, { type: 'driveTo', consistId: c.id, ...goal });
}
function change(
  s: GameState,
  r: ScheduledRun,
  c: Consist,
  phase: ScheduledRun['phase'],
  status: string,
) {
  r.phase = phase;
  r.waitReason = '';
  c.status = status;
  emit(s, trainLabel(c.train) + ' · ' + status);
}
function nextLimit(s: GameState, c: Consist, point: Goal) {
  for (const train of [c, reversedCopy(s, c)]) {
    const path = legRoute(s, train, point, false);
    if (path)
      return limitAhead(s, path.legs, train.head, path.end, 'shunt', c.id)
        ?.marker;
  }
}
function clearLimits(s: GameState, c: Consist, point: Goal, allowed: string[]) {
  for (let i = 0; i < allowed.length; i++) {
    const marker = nextLimit(s, c, point);
    if (!marker) return true;
    if (!allowed.includes(marker.id))
      throw Error('Rangierweg an ' + marker.name + ' prüfen.');
    if (s.interlockingMode === 'manual' && marker.interlockingId) {
      if (!reached(s, c, marker.position)) {
        drive(s, c, marker.position);
        return false;
      }
      throw Error(marker.interlockingId + ' · ' + marker.name + ' freigeben.');
    }
    command(s, {
      type: 'shuntPermit',
      consistId: c.id,
      markerId: marker.id,
      granted: true,
    });
  }
  return true;
}

function waypoints(s: GameState, r: ScheduledRun, c: Consist) {
  const out = r.phase === 'fromDepot';
  const route = scheduledPlatforms(s).depotRoute!;
  const points = out ? route.via : route.via.toReversed();
  const i = r.depotStep ?? 0;
  const point = points[i];
  if (!point) return true;
  if (reached(s, c, point)) {
    r.depotStep = i + 1;
    return false;
  }
  checkTrack(s, c, point.edgeId);
  if (!i && out)
    for (const [node, branch] of passengerSiding(s, r)!.depotSwitches)
      setHand(s, node, branch);
  if (!clearLimits(s, c, point, out ? route.outward : route.inward))
    return false;
  drive(s, c, point);
  return false;
}

function depot(s: GameState, r: ScheduledRun, c: Consist) {
  const siding = passengerSiding(s, r)!;
  const out = r.phase === 'fromDepot';
  const loco = siding.locomotive;
  if (out) {
    if (!('stall' in loco) || r.depotStep !== undefined) return true;
    if (
      !tableCrossing(s, c, {
        out,
        stall: loco.stall,
        target: receivingYard(s).home,
      })
    )
      return false;
    r.depotStep = 0;
    return true;
  }
  return enterDepot(s, r, c);
}
function enterDepot(s: GameState, r: ScheduledRun, c: Consist) {
  const siding = passengerSiding(s, r)!;
  const loco = siding.locomotive;
  const stand = 'stall' in loco ? receivingYard(s).home : loco;
  if (r.depotStep === scheduledPlatforms(s).depotRoute!.via.length) {
    if (!reached(s, c, stand)) {
      checkTrack(s, c, stand.edgeId);
      for (const [node, branch] of siding.depotSwitches)
        setHand(s, node, branch);
      drive(s, c, stand);
      return false;
    }
    r.depotStep++;
  }
  if (!('stall' in loco)) return true;
  const target = engineStand(s, loco.stall, consistLength(s, c), c.id);
  return tableCrossing(s, c, { out: false, stall: loco.stall, target });
}

function depotRun(s: GameState, r: ScheduledRun, c: Consist) {
  const out = r.phase === 'fromDepot';
  if (out && !depot(s, r, c)) return;
  if (!waypoints(s, r, c)) return;
  if (!out && !depot(s, r, c)) return;
  delete r.depotStep;
  if (out)
    change(
      s,
      r,
      c,
      'collectCoaches',
      'Lok holt die Wagen aus ' + stand(s, r).edgeId.toUpperCase(),
    );
  else {
    change(s, r, c, 'stabled', 'Lok im Bw · Wagen abgestellt');
    delete c.train;
  }
}

function collect(s: GameState, r: ScheduledRun, c: Consist) {
  const cars = s.consists.find((x) => x.id === r.coachId)!;
  const first = locate(s.network, cars.path, cars.head);
  const goal =
    first.direction === -1
      ? first
      : locate(s.network, cars.path, cars.head - consistLength(s, cars));
  if (!reached(s, c, goal)) return drive(s, c, goal);
  command(s, { type: 'couple', consistId: c.id, at: 'front' });
  delete r.coachId;
  change(s, r, c, 'providing', 'Wagen an den Bahnsteig ziehen');
}

function leaveCoaches(s: GameState, r: ScheduledRun, c: Consist) {
  if (c.vehicleIds[0] !== r.consistId)
    command(s, { type: 'reverse', consistId: c.id });
  command(s, { type: 'split', consistId: c.id, after: 1 });
  const cars = s.consists.at(-1)!;
  r.coachId = cars.id;
  cars.status = 'Abgestellt · Dienstende';
  change(s, r, c, 'toDepot', 'Lok rückt ins Bw ein');
}

export function shuntPassenger(s: GameState, r: ScheduledRun, c: Consist) {
  if (r.phase === 'scheduled') {
    c.train = { category: lineFor(s, r.service).category, number: r.number };
    change(s, r, c, 'fromDepot', 'Zuglok rückt aus dem Bw aus');
  }
  if (r.phase === 'fromDepot' || r.phase === 'toDepot')
    return depotRun(s, r, c);
  for (const [node, branch] of passengerSiding(s, r)!.switches)
    setHand(s, node, branch);
  if (r.phase === 'collectCoaches') return collect(s, r, c);
  const goal = r.counter ? stationHalt(s.network, r.track, -1) : stand(s, r);
  if (reached(s, c, goal)) {
    if (!r.counter) return leaveCoaches(s, r, c);
    return change(s, r, c, 'unloading', 'Bereit zum Umsetzen der Zuglok');
  }
  checkTrack(s, c, goal.edgeId);
  drive(s, c, goal);
}
