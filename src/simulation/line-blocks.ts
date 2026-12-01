import type {
  GameState,
  LineBlockState,
  Leg,
  RouteReservation,
} from '../shared/types';
import { blockAt, blockTouches } from './blocks';
import type { TrackBlock } from './blocks';
import { occupantsLabel } from './labels';
import { occupancy } from './track';

// Line blocks towards the neighbouring stations (#2). The visible part is the
// track block between boundary and home signal (V/N); the line beyond the
// boundary is represented by the Rückblock: an outbound train that has left
// the boundary keeps the block occupied until the neighbour returns it.
export const LINE_TRAVEL_TIME = 180; // s operating time to the neighbour
export const LINES = {
  west: {
    edgeId: 'lead',
    name: 'Strecke Westhafen',
    neighbour: 'Westhafen',
    interlockingId: 'Bw',
  },
  east: {
    edgeId: 'approachEast',
    name: 'Strecke Lindenau',
    neighbour: 'Lindenau',
    interlockingId: 'Ai',
  },
} as const;
export type LineId = keyof typeof LINES;
export type LineDirection = LineBlockState['direction'];
export type LineStatus = {
  id: LineId;
  block: TrackBlock;
  direction: LineDirection;
  state: 'free' | 'reserved' | 'occupied' | 'returning';
  consistIds: string[];
  routeIds: string[];
  returning: LineBlockState['returning'];
};

export function lineState(s: GameState, id: LineId): LineBlockState {
  return (
    s.lineBlocks?.find((l) => l.id === id) ?? {
      id,
      direction: 'inbound',
      returning: null,
    }
  );
}
// Historical networks may lack a line track; they have no line block.
export function lineBlock(s: GameState, id: LineId) {
  const edge = s.network.edges[LINES[id].edgeId];
  return edge ? blockAt(s.network, edge.id, edge.geometry.length) : undefined;
}
function reservationLegs(s: GameState, r: RouteReservation): Leg[] {
  const prepared = s.preparedRoutes.find((p) => p.reservation === r);
  if (prepared) return prepared.path;
  return s.consists.find((c) => c.id === r.consistId)?.path ?? [];
}
// Outbound means travelling towards the boundary, i.e. in the direction of
// the line edge (both line edges end at the boundary).
function routeDirection(
  s: GameState,
  r: RouteReservation,
  block: TrackBlock,
  path?: Leg[],
): LineDirection | null {
  const legs = path ?? reservationLegs(s, r);
  for (const section of r.sections) {
    if (!blockTouches(block, section)) continue;
    const leg = legs[section.legIndex];
    if (leg) return leg.direction === 1 ? 'outbound' : 'inbound';
  }
  return null;
}
export function lineStatus(s: GameState, id: LineId): LineStatus {
  const block = lineBlock(s, id)!,
    state = lineState(s, id);
  const consistIds = [
    ...new Set(
      occupancy(s)
        .filter((o) => blockTouches(block, o))
        .map((o) => o.consistId),
    ),
  ];
  const routeIds = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ]
    .filter((r) => r.sections.some((section) => blockTouches(block, section)))
    .map((r) => r.id);
  return {
    id,
    block,
    direction: state.direction,
    state: state.returning
      ? 'returning'
      : consistIds.length
        ? 'occupied'
        : routeIds.length
          ? 'reserved'
          : 'free',
    consistIds,
    routeIds,
    returning: state.returning,
  };
}
// The neighbouring station is simulated: it always grants the permission
// while the line is clear. Refusals can be added here later.
function neighbourGrants() {
  return true;
}
function permissionText(id: LineId, direction: LineDirection) {
  return direction === 'outbound'
    ? `Ausfahrt nach ${LINES[id].neighbour}`
    : `Einfahrt aus ${LINES[id].neighbour}`;
}
// Why the line cannot be used in this direction now, or null.
export function linePermissionConflict(
  s: GameState,
  id: LineId,
  direction: LineDirection,
  consistId?: string,
) {
  const status = lineStatus(s, id);
  if (status.returning) {
    const rest = Math.max(0, Math.ceil(status.returning.releaseAt - s.time));
    return `${LINES[id].name}: Rückblock von ${LINES[id].neighbour} steht noch aus (${occupantsLabel(s, [status.returning.consistId])}, noch ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}).`;
  }
  const others = status.consistIds.filter((c) => c !== consistId);
  if (status.direction !== direction && others.length)
    return `${LINES[id].name}: besetzt durch ${occupantsLabel(s, others)}; Erlaubnis kann nicht wechseln.`;
  if (status.direction !== direction && !neighbourGrants())
    return `${LINES[id].name}: ${LINES[id].neighbour} verweigert die Erlaubnis.`;
  return null;
}
// Line block check for a route that is about to be granted.
export function lineConflict(s: GameState, r: RouteReservation, path?: Leg[]) {
  for (const id of Object.keys(LINES) as LineId[]) {
    const block = lineBlock(s, id),
      direction = block && routeDirection(s, r, block, path);
    if (!direction) continue;
    const conflict = linePermissionConflict(s, id, direction, r.consistId);
    if (conflict) return conflict;
  }
  return null;
}
function setDirection(s: GameState, id: LineId, direction: LineDirection) {
  const state = lineState(s, id);
  if (state.direction === direction) return null;
  s.lineBlocks = [
    ...(s.lineBlocks ?? []).filter((l) => l.id !== id),
    { ...state, direction },
  ].sort((a, b) => a.id.localeCompare(b.id));
  return `${LINES[id].name}: Erlaubnis für ${permissionText(id, direction)} von ${LINES[id].neighbour} erhalten.`;
}
// Apply the permission for a granted route; returns event messages.
export function takeLinePermission(
  s: GameState,
  r: RouteReservation,
  path?: Leg[],
) {
  const messages: string[] = [];
  for (const id of Object.keys(LINES) as LineId[]) {
    const block = lineBlock(s, id),
      direction = block && routeDirection(s, r, block, path);
    if (!direction) continue;
    const message = setDirection(s, id, direction);
    if (message) messages.push(message);
  }
  return messages;
}
export function requestLinePermission(
  s: GameState,
  id: LineId,
  direction: LineDirection,
) {
  const conflict = linePermissionConflict(s, id, direction);
  if (conflict) throw Error(conflict);
  const status = lineStatus(s, id);
  if (status.direction !== direction && status.routeIds.length)
    throw Error(
      `${LINES[id].name}: Fahrstraße ${status.routeIds.join(', ')} zuerst auflösen.`,
    );
  return (
    setDirection(s, id, direction) ??
    `${LINES[id].name}: Erlaubnis für ${permissionText(id, direction)} liegt bereits vor.`
  );
}
// Visiting trains entering from the line take the inbound permission.
export function takeInboundPermission(s: GameState, id: LineId) {
  return setDirection(s, id, 'inbound');
}
// An outbound train has left the boundary: the block stays occupied until the
// neighbour returns it after the travel time.
export function startReturn(s: GameState, id: LineId, consistId: string) {
  s.lineBlocks = [
    ...(s.lineBlocks ?? []).filter((l) => l.id !== id),
    {
      ...lineState(s, id),
      direction: 'outbound' as const,
      returning: { consistId, releaseAt: s.time + LINE_TRAVEL_TIME },
    },
  ].sort((a, b) => a.id.localeCompare(b.id));
}
// Fixed-step update: returns messages for line blocks returned in this step.
export function tickLineBlocks(s: GameState) {
  const messages: string[] = [];
  for (const state of s.lineBlocks ?? [])
    if (state.returning && s.time >= state.returning.releaseAt - 1e-9) {
      messages.push(
        `Rückblock von ${LINES[state.id].neighbour}: ${LINES[state.id].name} frei.`,
      );
      state.returning = null;
    }
  return messages;
}
