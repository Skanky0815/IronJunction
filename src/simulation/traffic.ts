import { trainName } from './neighbours';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import type { Command, Consist, GameState } from '../shared/types';
import { applyCommand } from './engine';
import { emit } from './engine-events';
import { driveJourney } from './journeys';
import { consistLength, occupancy } from './track';
import { offstageAt, portalById, withinZone } from './portals';
import { lineDef } from './line-blocks';
import { launchEntry } from './entry-speed';
import { virtualConflict } from './virtual-line-dispatch';
import { advanceReason, entryReason } from './dispatcher';
import {
  lineStatus,
  lineState,
  linePermissionConflict,
  startReturn,
  takeInboundPermission,
} from './line-blocks';
import { blockAt, blockState, trainRouteObstruction } from './blocks';
import { serviceHold } from './service-dispatch';
import { exitLineOf } from './line-commitment';
import { trainLabel } from './train-numbers';
import { SERVICE_NAMES } from './train-services';
import { regularRun } from './operating-runs';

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
function lineOf(s: GameState, portalId: string) {
  return portalById(s.network, portalId).lineId;
}
export function entryBlock(s: GameState, portalId: string) {
  const { edgeId, distance } = portalById(s.network, portalId).position;
  return blockAt(s.network, edgeId, distance);
}
export function entryClear(s: GameState, portalId: string) {
  const block = entryBlock(s, portalId);
  if (!block) throw Error(`Kein Streckenblock am Portal ${portalId}.`);
  const line = lineOf(s, portalId);
  if (lineState(s, line).block) return false;
  if (blockState(s, block) !== 'free') return false;
  const status = lineStatus(s, line);
  return (
    status.direction === 'inbound' ||
    (!status.consistIds.length && !status.routeIds.length)
  );
}
function serviceName(s: GameState, c: Consist) {
  const service = regularRun(s, c.id)?.service;
  return (
    trainLabel(c.train) || (service ? SERVICE_NAMES[service] : 'Übergabelok')
  );
}
export function entryWaitReason(s: GameState, portalId: string, c?: Consist) {
  const reason = c && entryReason(s, c);
  if (reason) return reason;
  const line = lineOf(s, portalId);
  if (lineState(s, line).block?.kind === 'incoming')
    return 'Rückblock der vorigen Einfahrt ausstehend.';
  return (
    linePermissionConflict(s, line, 'inbound') ??
    `${lineDef(s.network, line).name} ist noch belegt oder reserviert.`
  );
}
export function enterTraffic(s: GameState, c: Consist, portalId: string) {
  if (!entryClear(s, portalId) || entryReason(s, c)) return false;
  const portal = portalById(s.network, portalId);
  const permission = takeInboundPermission(s, portal.lineId);
  if (permission) emit(s, permission);
  delete c.offstage;
  delete c.plan;
  const start = offstageAt(portal, consistLength(s, c));
  c.path = start.path;
  c.head = start.head;
  c.target = null;
  c.speed = 0;
  c.acceleration = 0;
  c.stopReason = 'destination';
  c.movementMode = 'train';
  for (const id of c.vehicleIds)
    if (s.vehicles[id].kind === 'locomotive') s.vehicles[id].facing = 1;
  const line = lineState(s, portal.lineId);
  line.block = { kind: 'incoming', consistId: c.id, label: trainName(s, c.id) };
  line.trains = line.trains.filter((t) => t.consistId !== c.id);
  return true;
}
export function clearedStation(s: GameState, c: Consist, portalId: string) {
  if (
    c.target !== null ||
    c.speed !== 0 ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return false;
  const portal = portalById(s.network, portalId);
  const parts = occupancy(s).filter((o) => o.consistId === c.id);
  return !!parts.length && parts.every((o) => withinZone(portal, o));
}
export function archiveTraffic(s: GameState, c: Consist, portalId: string) {
  if (!clearedStation(s, c, portalId)) return false;
  const portal = portalById(s.network, portalId);
  const line = lineState(s, portal.lineId);
  if (virtualConflict(s, line, 'outbound', c.id)) return false;
  c.offstage = portalId;
  delete c.plan;
  startReturn(s, portal.lineId, c.id);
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
export function handOverForShunting(s: GameState, c: Consist, t: Controller) {
  const label = trainLabel(c.train);
  if (!releaseTraffic(s, c)) {
    trafficWait(s, t, label, 'Fahrstraße noch festgelegt');
    return false;
  }
  return switchTrafficMode(s, c, t, label, 'shunt');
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
  const reason = advanceReason(s, c);
  if (reason) trafficWait(s, t, label, reason);
  return !!reason;
}
function signalWaitReason(s: GameState, c: Consist) {
  if (
    s.interlockingMode !== 'manual' ||
    !c.signalWait ||
    c.movementMode !== 'train'
  )
    return c.status;
  const id = c.signalWait.signalId;
  const route = s.preparedRoutes.find((p) => p.signalId === id && !p.usedBy);
  if (route) {
    const block = trainRouteObstruction(s, {
      ...route.reservation,
      consistId: c.id,
    });
    if (block) return `${c.status} · ${block.name} belegt`;
  }
  const exit = exitLineOf(s, c);
  if (exit && lineDef(s.network, exit).edges.includes(c.signalWait.edgeId)) {
    const hold = serviceHold(s, lineState(s, exit), c.id);
    if (hold) return `${c.status} · ${hold}`;
  }
  if (s.network.lines.some((line) => line.homeSignal === id)) {
    if (!route) return `${c.status} · Einfahrstraße fehlt`;
    if (!s.network.signals.find((sig) => sig.id === id)?.enabled)
      return `${c.status} · Einfahrsignal nicht freigegeben`;
  }
  return c.status;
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
  if (c.target === null) trafficWait(s, t, label, signalWaitReason(s, c));
  else t.waitReason = '';
}
export function launchArrival(
  s: GameState,
  c: Consist,
  portalId: string,
  arrival: { speed: number },
) {
  launchEntry(s.network, c, portalId, arrival.speed);
}
