import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import type { Command, Consist, GameState } from '../shared/types';
import { applyCommand } from './engine';
import { emit } from './engine-events';
import { driveJourney } from './journeys';
import { occupancy } from './track';
import {
  lineStatus,
  lineState,
  linePermissionConflict,
  startReturn,
  takeInboundPermission,
} from './line-blocks';
import { blockAt, blockState } from './blocks';
import { trainLabel } from './train-numbers';
import { entryConflict, moveConflict } from './station-conflicts';

export const TRAFFIC_TURNAROUND = 120;
export const MAX_VISITING_TRAIN_LENGTH = 200;
type Controller = { waitReason: string };
export function trafficQuiet(s: GameState, command: Command) {
  const events = [...s.events],
    nextId = s.nextId;
  applyCommand(s, command, true);
  const warning =
    s.nextId > nextId && s.events.at(-1)?.kind === 'warning'
      ? s.events.at(-1)!.message
      : null;
  s.events = events;
  s.nextId = nextId;
  return warning;
}
export function trafficWait(
  s: GameState,
  t: Controller,
  label: string,
  message: string,
) {
  if (t.waitReason !== message) emit(s, `${label} wartet: ${message}`);
  t.waitReason = message;
}
export const TRAFFIC_BOUNDARY_ZONE = 220;
export function entryBlock(s: GameState, side: 'east' | 'west') {
  const edgeId = side === 'east' ? 'approachEast' : 'lead';
  return blockAt(s.network, edgeId, s.network.edges[edgeId].geometry.length);
}
export function entryClear(s: GameState, side: 'east' | 'west') {
  const block = entryBlock(s, side);
  if (!block) throw Error(`Kein Streckenblock an der Grenze ${side}.`);
  if (blockState(s, block) !== 'free' || lineState(s, side).returning)
    return false;
  const status = lineStatus(s, side);
  return (
    status.direction === 'inbound' ||
    (!status.consistIds.length && !status.routeIds.length)
  );
}
const fallbackNames = {
  passenger: 'Personenzug',
  express: 'Schnellzug',
  goods: 'Durchgangsgüterzug',
};

function serviceName(s: GameState, c: Consist) {
  const service = (['passenger', 'express', 'goods'] as const).find(
    (id) => s[id]?.consistId === c.id,
  );
  return (
    trainLabel(c.train) || (service ? fallbackNames[service] : 'Übergabelok')
  );
}
export function entryWaitReason(
  s: GameState,
  side: 'east' | 'west',
  c?: Consist,
) {
  const conflict = c && entryConflict(s, c);
  if (conflict) return conflictReason(s, conflict);
  return (
    linePermissionConflict(s, side, 'inbound') ??
    `${side === 'east' ? 'Östliche' : 'Westliche'} Strecke ist noch belegt oder reserviert.`
  );
}
export function enterTraffic(s: GameState, c: Consist, side: 'east' | 'west') {
  if (!entryClear(s, side) || entryConflict(s, c)) return false;
  const permission = takeInboundPermission(s, side);
  if (permission) emit(s, permission);
  delete c.offstage;
  delete c.plan;
  c.path = [
    { edgeId: side === 'east' ? 'approachEast' : 'lead', direction: -1 },
  ];
  c.head = 130;
  c.target = null;
  c.speed = 0;
  c.acceleration = 0;
  c.stopReason = 'destination';
  c.movementMode = 'train';
  for (const id of c.vehicleIds)
    if (s.vehicles[id].kind === 'locomotive') s.vehicles[id].facing = 1;
  return true;
}
export function archiveTraffic(
  s: GameState,
  c: Consist,
  side: 'east' | 'west',
) {
  if (
    c.target !== null ||
    c.speed !== 0 ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return false;
  const edgeId = side === 'east' ? 'approachEast' : 'lead',
    limit = s.network.edges[edgeId].geometry.length - TRAFFIC_BOUNDARY_ZONE;
  const parts = occupancy(s).filter((o) => o.consistId === c.id);
  if (!parts.length || parts.some((o) => o.edgeId !== edgeId || o.low < limit))
    return false;
  c.offstage = side;
  delete c.plan;
  startReturn(s, side, c.id);
  return true;
}
export function releaseTraffic(s: GameState, c: Consist) {
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (c.target !== null) return false;
  if (!r) return true;
  return !trafficQuiet(s, { type: 'releaseRoute', routeId: r.id });
}
export function approachSignal(
  s: GameState,
  c: Consist,
  t: Controller,
  label: string,
  signalId: string,
) {
  const signal = s.network.signals.find((signal) => signal.id === signalId)!;
  const error = trafficQuiet(s, {
    type: 'move',
    consistId: c.id,
    edgeId: signal.position.edgeId,
    distance:
      signal.position.distance -
      signal.position.direction * SIGNAL_STOP_DISTANCE,
  });
  if (error) trafficWait(s, t, label, error);
  return !error;
}
function switchTrafficMode(
  s: GameState,
  c: Consist,
  t: Controller,
  label: string,
  mode: 'train' | 'shunt',
) {
  if (c.movementMode === mode) return true;
  const error = trafficQuiet(s, {
    type: 'movementMode',
    consistId: c.id,
    mode,
  });
  if (!error && c.movementMode === mode) return true;
  trafficWait(
    s,
    t,
    label,
    error ?? 'Betriebsart konnte nicht gewechselt werden.',
  );
  return false;
}
function planTraffic(
  s: GameState,
  c: Consist,
  t: Controller,
  label: string,
  edgeId: string,
  distance: number,
) {
  if (c.plan && c.plan.edgeId === edgeId && c.plan.distance === distance)
    return true;
  const error = trafficQuiet(s, {
    type: 'planMove',
    consistId: c.id,
    edgeId,
    distance,
  });
  if (error) trafficWait(s, t, label, error);
  return !error;
}
export function conflictReason(
  s: GameState,
  conflict: { other: Consist; edges: string[] },
) {
  return `Gemeinsame Gleise mit ${serviceName(s, conflict.other)} (${conflict.edges
    .map((id) => s.network.edges[id].name)
    .join(', ')}).`;
}
function held(s: GameState, c: Consist, t: Controller, label: string) {
  const conflict = moveConflict(s, c);
  if (conflict) trafficWait(s, t, label, conflictReason(s, conflict));
  return !!conflict;
}
export function dispatchTraffic(
  s: GameState,
  c: Consist,
  t: Controller,
  label: string,
  edgeId: string,
  distance: number,
  mode: 'train' | 'shunt',
) {
  if (held(s, c, t, label)) return;
  if (!switchTrafficMode(s, c, t, label, mode)) return;
  if (!planTraffic(s, c, t, label, edgeId, distance)) return;
  if (!c.journey) c.journey = { edgeId, distance };
  driveJourney(s, c);
  if (c.target === null) trafficWait(s, t, label, c.status);
  else t.waitReason = '';
}
