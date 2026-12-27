import { expect, it } from 'vitest';
import type { LinkedServerMessage } from '../../src/shared/linked-protocol';
import { startLinkedStation } from '../../src/linked/start';
import type { Passage, LineTransfer } from '../../src/shared/linked-types';
import { matchHost } from '../../src/linked/match-host';
import { linkedSession } from '../../src/linked/session';
import {
  advanceTo,
  answerOffer,
  exchange,
  openOffers,
} from '../../src/linked/station';
import {
  arrivedAt,
  copies,
  misplaced,
  sendTimber,
  stationOf,
  TIMBER,
} from '../helpers/linked';

type Client = {
  station: string;
  view: LineTransfer[];
  tick: number;
  refused: string;
  connection: ReturnType<ReturnType<typeof matchHost>['connect']>;
};

function server() {
  const files = new Map<string, string>();
  const start = () =>
    matchHost({
      newCode: () => 'ABCDEF',
      save: (match) => files.set(match.code, JSON.stringify(match)),
      load: (code) => (files.has(code) ? JSON.parse(files.get(code)!) : null),
    });
  return { files, start };
}

function join(
  host: ReturnType<typeof matchHost>,
  code: string | null,
  station: string | null,
  token: string,
  version = '1',
) {
  const client = {
    station: '',
    view: [],
    tick: 0,
    refused: '',
  } as unknown as Client;
  client.connection = host.connect({
    close() {},
    send(message: LinkedServerMessage) {
      const copy = JSON.parse(JSON.stringify(message)) as LinkedServerMessage;
      if (copy.type === 'welcome') client.station = copy.station;
      if (copy.type === 'welcome' || copy.type === 'view')
        client.view = copy.transfers;
      if (copy.type === 'clock') client.tick = copy.clock.tick;
      if (copy.type === 'refused') client.refused = copy.message;
    },
  });
  client.connection.receive({ type: 'hello', code, station, token, version });
  return client;
}

it('bringt einen Zug über den Server ans Ziel, auch nach dessen Neustart', () => {
  const { files, start } = server();
  const session = linkedSession();
  const fleet = Object.keys(copies(session));
  let host = start();
  const enter = () => [
    join(host, files.size ? 'ABCDEF' : null, 'falkenried', 'a'),
    join(host, 'ABCDEF', null, 'b'),
  ];
  let clients = enter();
  sendTimber(session);
  const step = () => {
    host.advance(1);
    host.announce();
    for (const client of clients) {
      const game = stationOf(session, client.station);
      for (const offer of openOffers(game))
        if (!game.answers[offer.id]) answerOffer(game, offer.id, 'accept');
      const requests = exchange(game, client.view);
      if (requests.length)
        client.connection.receive({
          type: 'requests',
          requests: JSON.parse(JSON.stringify(requests)),
        });
      advanceTo(game, client.tick);
      client.connection.receive({ type: 'progress', tick: game.tick });
    }
  };
  const phase = () => clients[0].view[0]?.phase;
  for (let i = 0; i < 20000 && phase() !== 'departed'; i++) step();
  expect(phase()).toBe('departed');
  for (let i = 0; i < 100; i++) step();
  host = start();
  clients = enter();
  expect(clients.map((c) => c.station)).toEqual(['falkenried', 'westhafen']);
  for (let i = 0; i < 40000 && !arrivedAt(session, 'westhafen'); i++) step();
  session.office = JSON.parse(files.get('ABCDEF')!).office;
  expect(misplaced(session, fleet)).toEqual([]);
  expect(stationOf(session, 'westhafen').state.vehicles[TIMBER].load).toBe(8);
});

it('wartet auf getrennte Spieler und ersetzt ein altes Fenster', () => {
  const host = server().start();
  const first = join(host, null, 'westhafen', 'a');
  const second = join(host, 'ABCDEF', null, 'b');
  expect(second.station).toBe('falkenried');
  host.advance(3);
  second.connection.leave();
  host.advance(3);
  host.announce();
  expect(first.tick).toBe(3);
  const again = join(host, 'ABCDEF', 'westhafen', 'a');
  expect(first.refused).toContain('anderen Fenster');
  first.connection.leave();
  join(host, 'ABCDEF', null, 'b');
  host.advance(3);
  host.announce();
  expect(again.tick).toBe(6);
});

it('legt eine verlassene Partie ab und öffnet sie wieder', () => {
  const { files, start } = server();
  const host = start();
  const first = join(host, null, 'westhafen', 'a');
  const second = join(host, 'ABCDEF', null, 'b');
  host.advance(7);
  first.connection.leave();
  second.connection.leave();
  expect(JSON.parse(files.get('ABCDEF')!).office.tick).toBe(7);
  host.advance(7);
  const again = join(host, 'ABCDEF', null, 'a');
  expect(again.station).toBe('westhafen');
  expect(again.tick).toBe(7);
});

it('weist unbekannte Partien und fremde Spielversionen ab', () => {
  const host = server().start();
  expect(() => join(host, 'XXXXXX', null, 'a')).toThrow('gibt es nicht');
  join(host, null, 'westhafen', 'a');
  expect(() => join(host, 'ABCDEF', null, 'b', '2')).toThrow('Spielversionen');
});

it('schützt einen belegten Platz auch vor der ersten Übergabe vor einem Neustart ohne Spielstand', () => {
  const host = server().start();
  const first = join(host, null, 'westhafen', 'a');
  const client = host.connect({ send() {}, close() {} });
  const hello = {
    type: 'hello',
    code: 'ABCDEF',
    version: '1',
    station: 'westhafen',
    token: 'a',
  } as const;
  expect(() => client.receive({ ...hello, hasState: false })).toThrow(
    'Spielstand',
  );
  expect(first.refused).toBe('');
  client.receive({ ...hello, hasState: true });
  expect(first.refused).toContain('anderen Fenster');
});

it('meldet eine abweichende Abfahrt dem Absender und behält den angenommenen Zug', () => {
  const host = server().start();
  const a = join(host, null, 'falkenried', 'a');
  const b = join(host, 'ABCDEF', null, 'b');
  const session = linkedSession();
  sendTimber(session);
  const game = stationOf(session, a.station);
  const [offer] = exchange(game, []);
  if (offer?.type !== 'offer') throw Error('Angebot fehlt');
  a.connection.receive({ type: 'requests', requests: [offer] });
  b.connection.receive({
    type: 'requests',
    requests: [{ type: 'accept', station: b.station, id: offer.id }],
  });
  const train = structuredClone(offer.train);
  train.train.number++;
  a.connection.receive({
    type: 'requests',
    requests: [{ type: 'depart', station: a.station, id: offer.id, train }],
  });
  expect(a.refused).toContain('Angebot');
  expect(b.view[0].phase).toBe('accepted');
  expect(b.view[0].train.train.number).toBe(offer.train.train.number);
});

it('behält das gewählte Bahnhofspaar und die erste Zugmeldung über einen Serverneustart', () => {
  const { start } = server();
  const host = start();
  const messages: LinkedServerMessage[] = [];
  const first = host.connect({
    send: (m) => messages.push(structuredClone(m)),
    close() {},
  });
  first.receive({
    type: 'hello',
    code: null,
    station: 'rosenburg',
    partner: 'lindenau',
    version: '2',
    token: 'a',
  });
  expect(messages[0]).toMatchObject({ type: 'welcome', partner: 'lindenau' });
  const other = join(host, 'ABCDEF', null, 'b', '2');
  expect(other.station).toBe('lindenau');
  const { state } = startLinkedStation('rosenburg', 'lindenau');
  const c = state.consists.find((c) => c.id === 'rtal')!;
  const passage: Passage = {
    to: 'lindenau',
    train: { category: 'P', number: 1202 },
    vehicles: c.vehicleIds.map((id) => ({
      ...state.vehicles[id],
      id: 'rosenburg/' + id,
    })),
    cargo: [],
    brakes: [],
    type: 'passage',
    id: 'rosenburg:fahrt',
    station: 'rosenburg',
    at: 32000,
  };
  first.receive({
    type: 'requests',
    requests: [passage, { ...passage, at: 32001 }],
  });
  const restarted = start().connect({
    send: (m) => messages.push(structuredClone(m)),
    close() {},
  });
  restarted.receive({
    type: 'hello',
    code: 'ABCDEF',
    station: 'lindenau',
    version: '2',
    token: 'b',
    hasState: true,
  });
  expect(messages.filter((m) => m.type === 'welcome').at(-1)).toMatchObject({
    partner: 'rosenburg',
    passages: [passage],
  });
});
