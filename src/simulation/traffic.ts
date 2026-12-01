import type { Command, Consist, GameState } from '../shared/types';
import { applyCommand, emit } from './engine';
import { driveJourney } from './journeys';
import { occupancy } from './track';
import {
  lineState,
  linePermissionConflict,
  startReturn,
  takeInboundPermission,
} from './line-blocks';
import { blockAt, blockState } from './blocks';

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
// Visiting trains leave the station only when they stand completely within
// the last 220 m of the line track (longest visiting train: 200 m).
export const TRAFFIC_BOUNDARY_ZONE = 220;
// The line block between the boundary and the home signal (V/N) must be free.
// Vehicles or routes behind the home signal, e.g. a train composed by the
// player pulling out onto the line track, do not prevent the entry; the
// following movements are protected by the regular reservation checks.
export function entryBlock(s: GameState, side: 'east' | 'west') {
  const edgeId = side === 'east' ? 'approachEast' : 'lead';
  return blockAt(s.network, edgeId, s.network.edges[edgeId].geometry.length);
}
export function entryClear(s: GameState, side: 'east' | 'west') {
  const block = entryBlock(s, side);
  if (!block) throw Error(`Kein Streckenblock an der Grenze ${side}.`);
  return blockState(s, block) === 'free' && !lineState(s, side).returning;
}
// Waiting reason shown while a visiting train cannot enter from this side.
export function entryWaitReason(s: GameState, side: 'east' | 'west') {
  return (
    linePermissionConflict(s, side, 'inbound') ??
    `${side === 'east' ? 'Östliche' : 'Westliche'} Strecke ist noch belegt oder reserviert.`
  );
}
export function enterTraffic(s: GameState, c: Consist, side: 'east' | 'west') {
  if (
    !entryClear(s, side) ||
    s.consists.some(
      (other) =>
        other.id !== c.id &&
        !other.offstage &&
        [s.freight?.consistId, s.passenger?.consistId].includes(other.id),
    )
  )
    return false;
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
  // Offstage entry may turn the locomotive, but never normalizes wagon orientations.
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
  // The train is on the line to the neighbour now: Rückblock pending.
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
    distance: signal.position.distance - signal.position.direction * 5,
  });
  if (error) trafficWait(s, t, label, error);
  return !error;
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
  if (c.movementMode !== mode) {
    const error = trafficQuiet(s, {
      type: 'movementMode',
      consistId: c.id,
      mode,
    });
    if (error || c.movementMode !== mode) {
      trafficWait(
        s,
        t,
        label,
        error ?? 'Betriebsart konnte nicht gewechselt werden.',
      );
      return;
    }
  }
  if (!c.plan || c.plan.edgeId !== edgeId || c.plan.distance !== distance) {
    const error = trafficQuiet(s, {
      type: 'planMove',
      consistId: c.id,
      edgeId,
      distance,
    });
    if (error) {
      trafficWait(s, t, label, error);
      return;
    }
  }
  if (!c.journey) c.journey = { edgeId, distance };
  driveJourney(s, c);
  if (c.target === null) trafficWait(s, t, label, c.status);
  else t.waitReason = '';
}
