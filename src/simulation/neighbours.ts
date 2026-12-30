import { REGULAR_SERVICES } from './train-services';
import { departures } from './service-dispatch';
import type { GameState, LineBlockState, Network } from '../shared/types';
import type { TrackLine } from '../shared/portal-types';
import { serveAtNeighbour } from './neighbour-depot';
import { portalById, portalOfLine } from './portals';
import { occupantsLabel } from './labels';
import { trainLabel } from './train-numbers';
import { freightYardTrack, usesReceivingTrack } from './neighbour-yard';
import { locate } from './track';

import { NEIGHBOURS, type Neighbour } from '../levels/network/rail-network';
export { NEIGHBOURS };
export function neighbourAtPortal(network: Network, portalId: string) {
  return neighbourOf(network, portalById(network, portalId).lineId);
}
export function neighbourOf(network: Network, lineId: string): Neighbour {
  const { link } = portalOfLine(network, lineId);
  if (link.kind !== 'virtual')
    throw Error(`Szene ${link.sceneId} ist noch nicht angebunden.`);
  const neighbour = NEIGHBOURS[link.neighbourId];
  if (!neighbour) throw Error(`Unbekannter Nachbar ${link.neighbourId}.`);
  return neighbour;
}

export function lineLabel(network: Network, lineId: string) {
  const track = network.lines.find((l) => l.id === lineId)?.track;
  const { name } = neighbourOf(network, lineId);
  return track ? `${name} ${track}` : name;
}

export function linesOfBox(network: Network, boxId: string) {
  return network.lines
    .filter(
      (line) =>
        line.interlockingId === boxId &&
        network.portals.some((p) => p.lineId === line.id),
    )
    .sort((a, b) => Number(!a.track) - Number(!b.track) || byTrack(a, b));
}

function byTrack(a: TrackLine, b: TrackLine) {
  return (a.track ?? '').localeCompare(b.track ?? '');
}

export function trainName(s: GameState, consistId: string) {
  const c = s.consists.find((c) => c.id === consistId);
  return trainLabel(c?.train) || occupantsLabel(s, [consistId]);
}

export function neighbourLoad(line: LineBlockState, time: number) {
  return (
    line.accepted.length + line.arrivals.filter((a) => a.until > time).length
  );
}

function nextFree(line: LineBlockState, time: number) {
  const until = line.arrivals
    .map((a) => a.until)
    .filter((t) => t > time)
    .sort((a, b) => a - b)[0];
  if (until === undefined) return '';
  const rest = Math.ceil(until - time);
  return `, nächstes frei in ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;
}

export function neighbourRefusal(
  s: GameState,
  line: LineBlockState,
  consistId: string,
) {
  if (line.accepted.includes(consistId)) return null;
  const n = neighbourOf(s.network, line.id);
  const link = portalOfLine(s.network, line.id).link;
  const neighbourId = link.kind === 'virtual' ? link.neighbourId : null;
  const planned = s.transfers.trips.filter(
    (trip) =>
      trip.consistId !== consistId &&
      trip.neighbourId === neighbourId &&
      trip.tracks &&
      !line.accepted.includes(trip.consistId) &&
      usesReceivingTrack(s, trip),
  ).length;
  const freight = neighbourId && freightYardTrack(s, neighbourId) ? 1 : 0;
  if (neighbourLoad(line, s.time) + planned + freight < n.tracks) return null;
  const who = s.consists.some((c) => c.id === consistId)
    ? trainName(s, consistId)
    : 'die Ausfahrt';
  return `${n.name} nimmt ${who} nicht an: alle ${n.tracks} Gleise belegt${nextFree(line, s.time)}.`;
}

export function acceptTrain(
  s: GameState,
  line: LineBlockState,
  consistId: string,
) {
  if (line.accepted.includes(consistId)) return null;
  if (!s.consists.some((c) => c.id === consistId)) return null;
  line.accepted.push(consistId);
  const station = s.network.stations?.[0]?.name ?? 'Bahnhof';
  return `Zugmeldung: ${station} bietet ${trainName(s, consistId)} an, ${neighbourOf(s.network, line.id).name} nimmt an.`;
}

export function arriveAtNeighbour(
  s: GameState,
  line: LineBlockState,
  consistId: string,
) {
  const label = trainName(s, consistId);
  line.accepted = line.accepted.filter((id) => id !== consistId);
  const n = neighbourOf(s.network, line.id);
  serveAtNeighbour(s, consistId);
  if (!s.transfers.trips.some((t) => t.consistId === consistId && t.tracks))
    line.arrivals.push({ label, until: s.time + n.dwell });
  if (
    s.linked?.reliefs?.some((r) => r.consistId === consistId) ||
    REGULAR_SERVICES.some((id) => s[id]?.consistId === consistId)
  ) {
    const c = s.consists.find((x) => x.id === consistId);
    if (c) delete c.train;
  }

  return `Rückmeldung: ${label} in ${n.name} angekommen.`;
}

export function orderedDepartures(s: GameState, lineId: string) {
  return s.transfers.trips.filter(
    (t) =>
      t.phase === 'ordered' &&
      portalById(s.network, t.portalId).lineId === lineId,
  );
}

function bound(
  s: GameState,
  line: LineBlockState,
  consistId: string,
  lineEdges: readonly string[],
) {
  const c = s.consists.find((c) => c.id === consistId);
  if (!c) return false;
  if (line.trains.some((t) => t.consistId === consistId)) return true;
  if (c.offstage) return false;
  if (
    [...orderedDepartures(s, line.id), ...departures(s, line.id)].some(
      (t) => t.consistId === consistId,
    )
  )
    return true;
  return (
    s.reservations.some((r) => r.consistId === consistId) ||
    lineEdges.includes(locate(s.network, c.path, c.head).edgeId)
  );
}

export function tidyNeighbour(
  s: GameState,
  line: LineBlockState,
  lineEdges: readonly string[],
) {
  if (line.arrivals.some((a) => a.until <= s.time))
    line.arrivals = line.arrivals.filter((a) => a.until > s.time);
  if (line.accepted.length)
    line.accepted = line.accepted.filter((id) => bound(s, line, id, lineEdges));
}
