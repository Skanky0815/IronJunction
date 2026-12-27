import type { LineRequest, LineTransfer } from '../shared/linked-types';
import {
  handleRequest,
  lineOffice,
  transfersFor,
  type LineOffice,
} from './line-office';
import { advanceTo, exchange, type LinkedStation } from './station';
import type { LinkedPair } from '../levels/network/linked-pair';
import { startLinkedStations } from './start';

export type Link = {
  requests(station: string, requests: LineRequest[]): LineRequest[];
  view(station: string, transfers: LineTransfer[]): LineTransfer[];
  online(station: string): boolean;
};

export type LinkedSession = {
  office: LineOffice;
  stations: LinkedStation[];
  checkpoints: Record<string, LinkedStation>;
  link: Link;
};

export const directLink: Link = {
  requests: (_, requests) => requests,
  view: (_, transfers) => transfers,
  online: () => true,
};

export function linkedSession(
  link: Link = directLink,
  pair?: LinkedPair,
): LinkedSession {
  const stations = [...startLinkedStations(pair)];
  const session = { office: lineOffice(), stations, checkpoints: {}, link };
  for (const station of stations) saveCheckpoint(session, station);
  return session;
}

export function saveCheckpoint(session: LinkedSession, station: LinkedStation) {
  session.checkpoints[station.id] = structuredClone(station);
}

export function restartStation(session: LinkedSession, id: string) {
  const restored = structuredClone(session.checkpoints[id]);
  session.stations = session.stations.map((s) => (s.id === id ? restored : s));
  return restored;
}

export function commitment(station: LinkedStation) {
  return JSON.stringify([
    (station.state.linked?.pending ?? []).map((p) => p.id),
    station.state.linked?.receipts,
    station.applied,
    station.entering,
    station.outgoing.map((o) => `${o.id}:${o.request.type}`),
    station.answers,
  ]);
}

function stepStation(session: LinkedSession, station: LinkedStation) {
  const { office, link } = session;
  if (!link.online(station.id)) return;
  const before = commitment(session.checkpoints[station.id]);
  const view = link.view(station.id, transfersFor(office, station.id));
  const requests = exchange(station, view, office.passages);
  if (commitment(station) !== before) saveCheckpoint(session, station);
  for (const request of link.requests(station.id, requests))
    handleRequest(office, request);
  advanceTo(station, office.tick);
}

export function stepSession(session: LinkedSession) {
  session.office.tick++;
  for (const station of session.stations) stepStation(session, station);
}
