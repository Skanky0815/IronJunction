import type { Network, GameState, Point } from '../shared/types';
import { geometry, line } from './geometry';
import { occupancy, locate, consistLength } from './track';
import { emit } from './engine-events';

export const STALLS = [1, 2, 3, 4, 5];
export const RADIUS = 12;
export const ANGLE = Math.PI / 12;
export function radial(center: Point, angle: number, r: number) {
  return {
    x: center.x - r * Math.cos(angle),
    y: center.y - r * Math.sin(angle),
  };
}
export function tableCenter(n: Network) {
  const p = n.nodes.bwe.point;
  return { x: p.x - RADIUS, y: p.y };
}

export function alignTable(n: Network, angle: number, locked: boolean) {
  const center = tableCenter(n);
  const e = n.edges.table;
  const a = radial(center, angle, -RADIUS),
    b = radial(center, angle, RADIUS);
  const index = Math.round(angle / ANGLE);
  const stall = 3 + index;
  n.nodes.rotorA.point = a;
  n.nodes.rotorB.point = b;
  e.geometry = geometry(line(a, b));
  e.from = locked && index === 0 ? 'bwe' : 'rotorA';
  e.to = locked ? 'bay' + stall : 'rotorB';
}

function tableOccupant(s: GameState) {
  const touching = occupancy(s).filter((p) => p.edgeId === 'table');
  if (!touching.length) return;
  const c = s.consists.find((c) => c.id === touching[0].consistId)!;
  const front = locate(s.network, c.path, c.head);
  const length = consistLength(s, c);
  const head =
    front.direction === 1 ? front.distance : 2 * RADIUS - front.distance;
  if (
    touching.length !== 1 ||
    c.vehicleIds.length !== 1 ||
    s.vehicles[c.vehicleIds[0]].kind !== 'locomotive' ||
    c.target !== null ||
    c.speed ||
    c.journey ||
    c.service ||
    c.uncoupling ||
    front.edgeId !== 'table' ||
    head - length < 0.25 ||
    head > 2 * RADIUS - 0.25
  )
    throw Error('Nur eine stehende Lok vollständig auf die Bühne stellen.');
  return { c, head, direction: front.direction };
}

export function turnTable(s: GameState, { stall }: { stall: number }) {
  const table = s.turntable;
  if (!table || !STALLS.includes(stall)) throw Error('Ungültiger Stand.');
  if (table.target !== table.angle) throw Error('Bühne dreht noch.');
  const routes = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ];
  if (routes.some((r) => r.sections.some((p) => p.edgeId === 'table')))
    throw Error('Fahrstraße über die Drehscheibe zuerst auflösen.');
  const occupant = tableOccupant(s);
  if (occupant) {
    const { c, head, direction } = occupant;
    c.path = [{ edgeId: 'table', direction }];
    c.head = head;
    delete c.plan;
  }
  table.target = (stall - 3) * ANGLE;
  alignTable(s.network, table.angle, table.target === table.angle);
}

export function tickTable(s: GameState, dt: number) {
  const table = s.turntable;
  if (!table || table.target === table.angle) return;
  const delta = table.target - table.angle;
  const step = (dt * ANGLE) / 5;
  table.angle =
    Math.abs(delta) <= step
      ? table.target
      : table.angle + Math.sign(delta) * step;
  const locked = table.angle === table.target;
  alignTable(s.network, table.angle, locked);
  if (locked)
    emit(
      s,
      'Drehscheibe verriegelt · Stand ' + (3 + Math.round(table.angle / ANGLE)),
      'success',
    );
}
