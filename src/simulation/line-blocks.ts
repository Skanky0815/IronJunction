import { blockConflict, tickBlock, issuePermission } from './block-form-a';
import { KW_LINE } from './kleinwalde-line';
import { departures, processRequests, serviceHold } from './service-dispatch';
import { offeredRouteOwner, transferHold } from './transfer-dispatch';
import type {
  Network,
  TrackLine,
  Portal,
  GameState,
  LineBlockState,
  Leg,
  RouteReservation,
} from '../shared/types';
import { blockAt, blockTouches, trackBlocks } from './blocks';
import type { TrackBlock } from './blocks';
import { occupantsLabel, routeLabel } from './labels';
import { occupancy } from './track';
import { reportReturnBlock } from './radio';
import { portalOfLine } from './portals';
import { outboundRun } from './line-run';
import { driveOffstage } from './line-supplies';
import {
  neighbourOf,
  trainName,
  acceptTrain,
  arriveAtNeighbour,
  neighbourRefusal,
  tidyNeighbour,
} from './neighbours';
import { arrivedOutbound, moveLineTrains } from './virtual-line-motion';
import type { EntryOpen } from './virtual-line-motion';
import { trainLength } from './virtual-line';
import { virtualConflict } from './virtual-line-dispatch';

export function lineDef(network: Network, id: string): TrackLine {
  const line = network.lines.find((l) => l.id === id);
  if (!line) throw Error(`Unbekannte Strecke ${id}.`);
  return line;
}
function lineIds(s: GameState) {
  return s.network.lines.map((line) => line.id);
}
export type LineId = string;
export function homeSignalOf(network: Network, portal: Portal) {
  const line = lineDef(network, portal.lineId);
  if (!line.homeSignal) throw Error(`${line.name}: kein Einfahrsignal.`);
  return line.homeSignal;
}
export type LineDirection = Exclude<LineBlockState['direction'], 'neutral'>;
export type LineStatus = {
  id: LineId;
  block: TrackBlock;
  blocks: TrackBlock[];
  direction: LineBlockState['direction'];
  operation?: LineBlockState['block'];
  state: 'free' | 'reserved' | 'occupied' | 'line' | 'pending';
  consistIds: string[];
  routeIds: string[];
  trains: LineBlockState['trains'];
  offers: LineBlockState['offers'];
};

export function lineState(s: GameState, id: LineId): LineBlockState {
  return (
    s.lineBlocks?.find((l) => l.id === id) ?? {
      id,
      direction: lineDef(s.network, id).running ?? 'neutral',
      trains: [],
      offers: [],
      requests: [],
      accepted: [],
      arrivals: [],
    }
  );
}
function storedLine(s: GameState, id: LineId) {
  return s.lineBlocks.find((l) => l.id === id);
}
export function lineBlock(s: GameState, id: LineId) {
  const portal = s.network.portals.find((p) => p.lineId === id);
  if (!portal || !s.network.edges[portal.position.edgeId]) return undefined;
  return blockAt(s.network, portal.position.edgeId, portal.position.distance);
}
function neighbourName(s: GameState, id: LineId) {
  return neighbourOf(s.network, id).name;
}
function lineRegion(s: GameState, id: LineId) {
  const home = s.network.signals.find(
    (sig) => sig.id === lineDef(s.network, id).homeSignal,
  );
  return lineDef(s.network, id)
    .edges.filter((edgeId) => s.network.edges[edgeId])
    .map((edgeId) => ({
      edgeId,
      low:
        home?.position.edgeId === edgeId && home.position.direction === -1
          ? home.position.distance
          : 0,
      high:
        home?.position.edgeId === edgeId && home.position.direction === 1
          ? home.position.distance
          : s.network.edges[edgeId].geometry.length,
    }));
}
export function lineBlocksOf(s: GameState, id: LineId) {
  const region = lineRegion(s, id);
  return trackBlocks(s.network).filter(
    (block) =>
      block.kind === 'track' && region.some((r) => blockTouches(block, r)),
  );
}
function touchesAny(
  blocks: TrackBlock[],
  part: { edgeId: string; low: number; high: number },
) {
  return blocks.some((block) => blockTouches(block, part));
}
function reservationLegs(s: GameState, r: RouteReservation): Leg[] {
  const prepared = s.preparedRoutes.find((p) => p.reservation === r);
  if (prepared) return prepared.path;
  return s.consists.find((c) => c.id === r.consistId)?.path ?? [];
}
function routeDirection(
  s: GameState,
  r: RouteReservation,
  blocks: TrackBlock[],
  path?: Leg[],
): LineDirection | null {
  const legs = path ?? reservationLegs(s, r);
  for (const section of r.sections) {
    if (!touchesAny(blocks, section)) continue;
    const leg = legs[section.legIndex];
    if (leg) {
      const portal = s.network.portals.find(
        (p) => p.position.edgeId === leg.edgeId,
      );
      return leg.direction === (portal?.position.direction ?? 1)
        ? 'outbound'
        : 'inbound';
    }
  }
  return null;
}
function lineCondition(
  virtual: boolean,
  consistIds: string[],
  routeIds: string[],
  operation: LineBlockState['block'],
): LineStatus['state'] {
  if (consistIds.length) return 'occupied';
  if (virtual) return 'line';
  if (operation && operation.kind !== 'permission') return 'pending';
  return routeIds.length ? 'reserved' : 'free';
}
export function lineRoutes(s: GameState, status: LineStatus) {
  return [...s.reservations, ...s.preparedRoutes.map((p) => p.reservation)]
    .filter((r) => status.routeIds.includes(r.id))
    .map((r) => routeLabel(s, r));
}

function lineOccupants(s: GameState, blocks: TrackBlock[]) {
  return [
    ...new Set(
      occupancy(s)
        .filter((o) => touchesAny(blocks, o))
        .map((o) => o.consistId),
    ),
  ];
}
export function lineStatus(s: GameState, id: LineId): LineStatus {
  const block = lineBlock(s, id)!,
    blocks = lineBlocksOf(s, id),
    state = lineState(s, id);
  const consistIds = lineOccupants(s, blocks);
  const routeIds = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ]
    .filter((r) => r.sections.some((section) => touchesAny(blocks, section)))
    .map((r) => r.id);
  return {
    id,
    block,
    blocks,
    direction: state.direction,
    operation: state.block,
    state: lineCondition(
      state.trains.length > 0,
      consistIds,
      routeIds,
      state.block,
    ),
    consistIds,
    routeIds,
    trains: state.trains,
    offers: state.offers,
  };
}
function permissionText(s: GameState, id: LineId, direction: LineDirection) {
  return direction === 'outbound'
    ? `Ausfahrt nach ${neighbourName(s, id)}`
    : `Einfahrt aus ${neighbourName(s, id)}`;
}
function fixedDirectionConflict(
  network: Network,
  id: LineId,
  direction: LineDirection,
) {
  const line = lineDef(network, id);
  if (!line.running || line.running === direction) return null;
  return `${line.name}: Gleis nur für ${line.running === 'outbound' ? 'Ausfahrten' : 'Einfahrten'}.`;
}
export function linePermissionConflict(
  s: GameState,
  id: LineId,
  direction: LineDirection,
  consistId?: string,
) {
  const fixed = fixedDirectionConflict(s.network, id, direction);
  if (fixed) return fixed;
  const status = lineStatus(s, id);
  const line = lineState(s, id);
  const virtual = virtualConflict(s, line, direction, consistId);
  if (virtual) return virtual;
  const others = status.consistIds.filter((c) => c !== consistId);
  if (
    status.direction !== direction &&
    others.length &&
    !(status.direction === 'neutral' && direction === 'inbound')
  )
    return `${lineDef(s.network, id).name}: besetzt durch ${occupantsLabel(s, others)}; Erlaubnis kann nicht wechseln.`;
  return blockConflict(line, direction, consistId);
}
export function departureBlocked(
  s: GameState,
  id: string,
  r: RouteReservation,
  path: Leg[],
) {
  return (
    s.interlockingMode === 'manual' &&
    s.lineBlocks.some(
      (line) =>
        serviceHold(s, line, id) &&
        routeDirection(s, r, lineBlocksOf(s, line.id), path) === 'outbound',
    )
  );
}
function outboundHold(s: GameState, line: LineBlockState, r: RouteReservation) {
  if (
    line.id !== KW_LINE ||
    s.interlockingMode !== 'manual' ||
    line.accepted.includes(r.consistId)
  )
    return serviceHold(s, line, r.consistId);
  const train = departures(s, line.id)[0];
  if (!train)
    return 'Die T 11 muss als Zugfahrt auf Gleis 1 Richtung Lindenau stehen.';
  return serviceHold(s, line, train.consistId);
}
export function lineConflict(s: GameState, r: RouteReservation, path?: Leg[]) {
  const hold = transferHold(s, r.consistId);
  if (hold) return hold;
  for (const id of lineIds(s)) {
    const blocks = lineBlocksOf(s, id),
      direction = blocks.length && routeDirection(s, r, blocks, path);
    if (!direction) continue;
    if (
      s.interlockingMode === 'manual' &&
      direction === 'outbound' &&
      id !== KW_LINE &&
      !lineState(s, id).block &&
      r.mode === 'train'
    )
      return `Ausfahrterlaubnis nach ${neighbourName(s, id)} anfragen.`;
    const line = lineState(s, id);
    const conflict =
      (direction === 'outbound' && r.mode === 'train'
        ? outboundHold(s, line, r)
        : null) ??
      linePermissionConflict(s, id, direction, r.consistId) ??
      (direction === 'outbound' && r.mode === 'train'
        ? neighbourRefusal(s, line, offeredRouteOwner(s, line, r, path))
        : null);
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
  return `${lineDef(s.network, id).name}: Erlaubnis für ${permissionText(s, id, direction)} von ${neighbourName(s, id)} erhalten.`;
}
function recordReturn(
  line: LineBlockState | undefined,
  direction: LineDirection,
  id: string,
) {
  if (
    (line?.block?.kind === 'outgoing' || line?.block?.kind === 'forwarded') &&
    direction === 'inbound' &&
    line.block.consistId === id
  )
    line.block = { ...line.block, kind: 'incoming' };
}
export function takeLinePermission(
  s: GameState,
  r: RouteReservation,
  path?: Leg[],
) {
  const messages: string[] = [];
  for (const id of lineIds(s)) {
    const blocks = lineBlocksOf(s, id),
      direction = blocks.length && routeDirection(s, r, blocks, path);
    if (!direction || (s.interlockingMode === 'manual' && r.mode === 'shunt'))
      continue;
    const message = setDirection(s, id, direction);
    if (message) messages.push(message);
    const line = storedLine(s, id);
    recordReturn(line, direction, r.consistId);
    const accepted =
      line &&
      direction === 'outbound' &&
      r.mode === 'train' &&
      s.interlockingMode !== 'manual'
        ? acceptTrain(s, line, r.consistId)
        : null;
    if (accepted) messages.push(accepted);
  }
  return messages;
}
export function requestLinePermission(
  s: GameState,
  id: LineId,
  direction: LineDirection,
) {
  const current = lineState(s, id);
  if (
    direction === 'inbound' &&
    !current.trains.length &&
    current.block?.kind === 'permission'
  )
    return issuePermission(s, current, direction);
  const conflict = linePermissionConflict(s, id, direction);
  if (conflict) throw Error(conflict);
  const status = lineStatus(s, id);
  if (status.consistIds.length)
    throw Error(
      `Strecke besetzt durch ${occupantsLabel(s, status.consistIds)}.`,
    );
  if (status.routeIds.length)
    throw Error(
      `${lineDef(s.network, id).name}: Fahrstraße ${status.routeIds.join(', ')} zuerst auflösen.`,
    );
  return issuePermission(s, lineState(s, id), direction);
}
export function takeInboundPermission(s: GameState, id: LineId) {
  return setDirection(s, id, 'inbound');
}
function bookOutboundRun(s: GameState, id: LineId, consistId: string) {
  const c = s.consists.find((x) => x.id === consistId);
  if (!c) return;
  const portal = portalOfLine(s.network, id),
    run = outboundRun(s, c, portal.id);
  driveOffstage(s, c, run, `nach ${neighbourOf(s.network, id).name}`);
}
export function startReturn(s: GameState, id: LineId, consistId: string) {
  bookOutboundRun(s, id, consistId);
  const line = storedLine(s, id)!;
  line.direction = 'outbound';
  if (!line.block || line.block.kind !== 'forwarded')
    line.block = { kind: 'sent', consistId, label: trainName(s, consistId) };
  line.trains.push({
    consistId,
    direction: 'outbound',
    position: trainLength(s, consistId),
    speed: 0,
  });
}
function finishOutbound(s: GameState, line: LineBlockState) {
  const messages: string[] = [];
  for (const t of arrivedOutbound(s, line)) {
    line.trains = line.trains.filter((x) => x !== t);
    messages.push(arriveAtNeighbour(s, line, t.consistId));
    if (!line.trains.length && !line.block) {
      if (lineStatus(s, line.id).state === 'free') line.direction = 'neutral';
      reportReturnBlock(s, lineDef(s.network, line.id));
    }
  }
  return messages;
}
export function tickLineBlocks(s: GameState, dt: number, entryOpen: EntryOpen) {
  const messages: string[] = [];
  for (const line of s.lineBlocks ?? []) {
    tickBlock(s, line);
    moveLineTrains(s, line, entryOpen, dt);
    messages.push(...finishOutbound(s, line));
    tidyNeighbour(s, line, lineDef(s.network, line.id).edges);
    processRequests(s, line);
  }
  return messages;
}
