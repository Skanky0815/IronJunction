import type {
  LinkedClientMessage,
  LinkedServerMessage,
} from '../shared/linked-protocol';
import { transfersFor } from './line-office';
import {
  advanceMatch,
  changeClock,
  clockFor,
  createMatch,
  matchRequest,
  partnerOf,
  reportProgress,
  takeSeat,
  type Match,
} from './match';

export type Peer = {
  send(message: LinkedServerMessage): void;
  close(): void;
};
type Room = { match: Match; peers: Map<string, Peer>; saved: number };
type Hello = Extract<LinkedClientMessage, { type: 'hello' }>;

export type HostOptions = {
  newCode(): string;
  save(match: Match): void;
  load(code: string): Match | null;
};

const SAVE_TICKS = 200;
const online = (room: Room) => [...room.peers.keys()];

function sendClock(room: Room) {
  for (const [station, peer] of room.peers)
    peer.send({
      type: 'clock',
      clock: clockFor(room.match, station, online(room)),
    });
}

function sendView(room: Room) {
  for (const [station, peer] of room.peers)
    peer.send({
      type: 'view',
      passages: room.match.office.passages,
      transfers: transfersFor(room.match.office, station),
    });
}

function handle(
  room: Room,
  station: string,
  message: LinkedClientMessage,
  save: (room: Room) => void,
) {
  const { match } = room;
  if (message.type === 'progress')
    return reportProgress(match, station, message.tick);
  if (message.type === 'clock') {
    changeClock(match, station, message.action);
    save(room);
    return sendClock(room);
  }
  if (message.type !== 'requests') return;
  const { revision } = match.office;
  for (const request of message.requests) {
    const verdict = matchRequest(match, station, request);
    if (!verdict.ok && ['offer', 'depart', 'passage'].includes(request.type))
      room.peers
        .get(station)
        ?.send({ type: 'refused', message: verdict.reason! });
  }
  if (match.office.revision === revision) return;
  save(room);
  sendView(room);
}

function advanceRoom(room: Room, steps: number, save: (room: Room) => void) {
  advanceMatch(room.match, online(room), steps);
  if (room.match.office.tick - room.saved >= SAVE_TICKS) save(room);
}

function roomStore(options: HostOptions) {
  const rooms = new Map<string, Room>();
  const save = (room: Room) => {
    room.saved = room.match.office.tick;
    options.save(room.match);
  };
  const forget = (room: Room) => {
    save(room);
    rooms.delete(room.match.code);
  };
  const open = (match: Match) => {
    const room = { match, peers: new Map<string, Peer>(), saved: 0 };
    rooms.set(match.code, room);
    return room;
  };
  const find = (hello: Hello) => {
    const { code, version, station, partner } = hello;
    if (!code)
      return open(createMatch(options.newCode(), version, station, partner));
    const room = rooms.get(code);
    if (room) return room;
    const stored = options.load(code);
    if (!stored) throw Error('Diese Partie gibt es nicht.');
    return open(stored);
  };
  return { rooms, save, forget, find };
}

export function matchHost(options: HostOptions) {
  const { rooms, save, forget, find } = roomStore(options);
  return {
    connect: (peer: Peer) => connection(peer, find, save, forget),
    advance(steps: number) {
      for (const room of rooms.values()) advanceRoom(room, steps, save);
    },
    announce() {
      for (const room of rooms.values()) sendClock(room);
    },
  };
}

function checkSeat(match: Match, hello: Hello) {
  if (match.version !== hello.version)
    throw Error('Die Spielversionen passen nicht zusammen.');
  const returning = Object.values(match.seats).some(
    (s) => s.token === hello.token,
  );
  if (hello.hasState === false && returning)
    throw Error('Der Spielstand dieser Partie fehlt in diesem Browser.');
  if (
    hello.hasState &&
    (!hello.station || match.seats[hello.station]?.token !== hello.token)
  )
    throw Error('Der Spielstand gehört nicht zu diesem Platz.');
}

function enterRoom(room: Room, hello: Hello, peer: Peer) {
  const { match } = room;
  checkSeat(match, hello);
  const station = takeSeat(match, hello.token, hello.station);
  const former = room.peers.get(station);
  room.peers.set(station, peer);
  former?.send({
    type: 'refused',
    message: 'Die Partie wurde in einem anderen Fenster geöffnet.',
  });
  former?.close();
  peer.send({
    type: 'welcome',
    code: match.code,
    station,
    partner: partnerOf(match, station),
    passages: match.office.passages,
    transfers: transfersFor(match.office, station),
  });
  return station;
}

function connection(
  peer: Peer,
  find: (hello: Hello) => Room,
  save: (room: Room) => void,
  forget: (room: Room) => void,
) {
  let seated: { room: Room; station: string } | null = null;
  const seat = (hello: Hello) => {
    const room = find(hello);
    seated = { room, station: enterRoom(room, hello, peer) };
    save(room);
    sendClock(room);
  };
  return {
    receive(message: LinkedClientMessage) {
      if (seated) {
        const { room, station } = seated;
        if (room.peers.get(station) === peer)
          handle(room, station, message, save);
      } else if (message.type === 'hello') seat(message);
    },
    leave() {
      if (!seated || seated.room.peers.get(seated.station) !== peer) return;
      seated.room.peers.delete(seated.station);
      if (seated.room.peers.size) sendClock(seated.room);
      else forget(seated.room);
    },
  };
}
