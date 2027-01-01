import type { Network, GameState } from '../shared/types';
import { geometry, line } from './geometry';
import { occupancy, locate, consistLength } from './track';
import { emit } from './engine-events';

import { tablePlan } from './level-depot';
import type { TablePlan } from '../levels/depot';
export { STALLS, ENTRY_STALL, ANGLE, RADIUS } from '../levels/depot';

import { bayAt, radial } from './table-geometry';
export { bayAt, radial };
export function tableCenter(n: Network) {
  const plan = tablePlan(n);
  return radial(n.nodes[plan.entryNode].point, 0, plan.radius);
}

export function alignTable(n: Network, angle: number, locked: boolean) {
  const plan = tablePlan(n),
    center = tableCenter(n);
  const bay = locked ? bayAt(plan, angle) : undefined;
  const a = radial(center, angle, -plan.radius),
    b = radial(center, angle, plan.radius);
  n.nodes[plan.rotorA].point = a;
  n.nodes[plan.rotorB].point = b;
  const edge = n.edges[plan.edge];
  edge.geometry = geometry(line(a, b));
  const reversed = bay && bay.angle !== angle;
  const entry =
    bay?.entryNode ?? (bay?.angle === 0 ? plan.entryNode : undefined);
  edge.from = (reversed ? bay.node : entry) ?? plan.rotorA;
  edge.to = (reversed ? entry : bay?.node) ?? plan.rotorB;
}

function tableOccupant(s: GameState, plan: TablePlan) {
  const touching = occupancy(s).filter((p) => p.edgeId === plan.edge);
  if (!touching.length) return;
  const c = s.consists.find((c) => c.id === touching[0].consistId)!;
  const front = locate(s.network, c.path, c.head);
  const length = consistLength(s, c);
  const head =
    front.direction === 1 ? front.distance : 2 * plan.radius - front.distance;
  if (
    touching.length !== 1 ||
    c.vehicleIds.length !== 1 ||
    s.vehicles[c.vehicleIds[0]].kind !== 'locomotive' ||
    c.target !== null ||
    c.speed ||
    c.journey ||
    c.service ||
    c.uncoupling ||
    front.edgeId !== plan.edge ||
    head - length < 0.25 ||
    head > 2 * plan.radius - 0.25
  )
    throw Error('Nur eine stehende Lok vollständig auf die Bühne stellen.');
  return { c, head, direction: front.direction };
}

type TableMove = { stall: number } | { reverse: true };

function targetAngle(plan: TablePlan, angle: number, move: TableMove) {
  const current = bayAt(plan, angle);
  const reversed = current.angle !== angle;
  if ('reverse' in move)
    return reversed ? current.angle : current.angle + Math.PI;
  const bay = plan.bays.find((b) => b.stall === move.stall);
  if (!bay) throw Error('Ungültiger Stand.');
  return reversed ? bay.angle + Math.PI : bay.angle;
}

export function turnTable(s: GameState, move: TableMove) {
  const table = s.turntable;
  const plan = tablePlan(s.network);
  if (!table) throw Error('Ungültiger Stand.');
  if (table.target !== table.angle) throw Error('Bühne dreht noch.');
  const target = targetAngle(plan, table.angle, move);
  const routes = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ];
  if (routes.some((r) => r.sections.some((p) => p.edgeId === plan.edge)))
    throw Error('Fahrstraße über die Drehscheibe zuerst auflösen.');
  const occupant = tableOccupant(s, plan);
  if (occupant) {
    const { c, head, direction } = occupant;
    c.path = [{ edgeId: plan.edge, direction }];
    c.head = head;
    delete c.plan;
  }
  table.target = target;
  alignTable(s.network, table.angle, table.target === table.angle);
}

export function finishTable(s: GameState) {
  const table = s.turntable;
  if (!table || table.angle === table.target) return;
  table.angle = table.target;
  alignTable(s.network, table.angle, true);
  emit(
    s,
    'Drehscheibe verriegelt · Stand ' +
      bayAt(tablePlan(s.network), table.angle).stall,
    'success',
  );
}

export function tickTable(s: GameState, dt: number) {
  const table = s.turntable;
  if (!table || table.target === table.angle) return;
  const delta = table.target - table.angle;
  const step = dt * tablePlan(s.network).speed;
  if (Math.abs(delta) <= step) return finishTable(s);
  table.angle += Math.sign(delta) * step;
  alignTable(s.network, table.angle, false);
}
