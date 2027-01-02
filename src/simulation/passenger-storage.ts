import { operation } from '../levels/regions/operation';
import type { ScheduledRun } from '../shared/scheduled-run';
import type { Command, Consist, GameState } from '../shared/types';
import { dispatchCommand } from './engine-commands';
import { parked } from './level-kit';
import { engineStand } from './port-yard';
import { consistLength, locate, occupancy } from './track';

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
