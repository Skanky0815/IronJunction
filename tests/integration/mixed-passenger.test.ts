import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { Command, GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { automaticConsist } from '../../src/simulation/freight';
import { startRegion } from '../../src/simulation/region-start';
import { occupancy } from '../../src/simulation/track';

const reload = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
function arrival() {
  const s = startRegion('kleinwalde');
  const r = s.scheduledRuns!.find((t) => t.number === 1406)!;
  const consistId = r.consistId;
  const loco = () => s.consists.find((c) => c.id === consistId)!;
  const go = (seconds: number) => {
    for (let i = 0; i < seconds * 20; i++) tick(s);
  };
  const send = (cmd: Command) => applyCommand(s, cmd);
  const route = (signalId: string) => {
    send({ type: 'lockDetectedRoute', signalId });
    send({ type: 'signal', signalId, enabled: true });
  };
  s.paused = false;
  s.time = r.due;
  go(2);
  expect(s.lineBlocks[0].offers[0]?.consistId).toBe(consistId);
  send({ type: 'grantDispatch', consistId });
  go(820);
  expect(loco().signalWait?.signalId).toBe('A');
  expect(automaticConsist(s, loco())).toBe(true);
  route('A');
  go(130);
  expect(r.phase).toBe('preparing');
  expect(loco().movementMode).toBe('shunt');
  expect(automaticConsist(s, loco())).toBe(false);
  send({ type: 'signal', signalId: 'A', enabled: false });
  send({ type: 'releasePreparedRoute', routeId: s.preparedRoutes[0].id });
  send({ type: 'returnBlock', lineId: r.entry, consistId });
  return { s, r, loco, consistId, send, go, route };
}

it('übergibt den PmG nach dem Ausstieg und fährt nach Freigabe mit den Reisezugwagen zurück', () => {
  const { s, r, loco, consistId, send, go, route } = arrival();
  const fleet = Object.keys(s.vehicles).sort();
  const cars = loco().vehicleIds.slice(1, 4);
  const sw = (switchId: string) => send({ type: 'switch', switchId });
  const drive = (edgeId: string, distance: number, seconds: number) => {
    send({ type: 'driveTo', consistId, edgeId, distance });
    go(seconds);
  };
  const split = (after: number) => {
    send({ type: 'split', consistId, after });
    go(80);
  };
  const couple = () => {
    send({ type: 'couple', consistId });
    go(80);
  };
  const pull = () =>
    drive('line', s.network.edges.line.geometry.length - 80, 160);
  const ready = () => send({ type: 'readyPassenger', consistId });
  ready();
  expect(r.phase).toBe('preparing');
  expect(s.events.at(-1)?.message).toContain('Güterwagen');
  split(1);
  expect(
    reload(s).consists.find((c) => c.id === r.coachId)?.vehicleIds,
  ).toHaveLength(6);
  sw('W2');
  drive('head', 21, 75);
  sw('W2');
  sw('W3');
  sw('W1');
  pull();
  sw('W1');
  sw('W3');
  drive('platform', 110, 95);
  couple();
  split(3);
  pull();
  sw('W1');
  sw('W2');
  sw('W3');
  drive('loading', 90, 190);
  couple();
  sw('W3');
  drive('loading', 100, 85);
  split(4);
  expect(
    reload(s).consists.find((c) => c.id === r.coachId)?.vehicleIds,
  ).toEqual(cars);
  pull();
  sw('W2');
  sw('W1');
  drive('platform', 120, 125);
  couple();
  ready();
  expect(loco().vehicleIds).toEqual([consistId, ...cars.reverse()]);
  expect(loco().train?.number).toBe(1407);
  expect(loco().movementMode).toBe('train');
  expect(automaticConsist(s, loco())).toBe(true);
  send({ type: 'offerService', lineId: r.exit, consistId, visit: r.visit });
  send({
    type: 'requestLinePermission',
    lineId: r.exit,
    direction: 'outbound',
  });
  route('P');
  go(780);
  expect(r.phase).toBe('outbound');
  expect(r.actual[r.slot]).toBeGreaterThanOrEqual(r.departure);
  const entry = s.timetable.entries.find((e) => e.number === 1407)!;
  expect(entry.arrival).toBe(r.arrivals[r.slot]);
  expect(entry.arrival).not.toBeNull();
  expect(entry.departure).toBe(r.actual[r.slot]);
  const stamp = {
    type: 'stampTrain',
    service: r.service,
    number: 1407,
  } as const;
  send(stamp);
  expect(entry.stamped).toBe(s.time);
  const restored = reload(s);
  applyCommand(restored, stamp);
  expect(
    restored.ledger.entries.filter((e) => e.category === 'Zugleistung'),
  ).toHaveLength(1);
  expect(
    occupancy(s)
      .filter((p) => p.vehicleId.startsWith('wagen-'))
      .map((p) => p.edgeId),
  ).toEqual(['loading', 'loading', 'loading']);
  expect(
    reload(s)
      .consists.flatMap((c) => c.vehicleIds)
      .sort(),
  ).toEqual(fleet);
});

it('hält den Folgezug bei verspäteter Wende am Nachbarbahnhof zurück', () => {
  const { s, go } = arrival();
  const next = s.scheduledRuns!.find((r) => r.number === 1402)!;
  s.time = next.due;
  go(4);
  expect(next.waitReason).toContain('Bahnsteig');
  expect(s.lineBlocks[0].offers).toHaveLength(0);
});

it('überlässt auch bei automatischem Stellwerk die Rangierarbeit dem Spieler', () => {
  const s = startRegion('kleinwalde');
  s.interlockingMode = 'automatic';
  s.paused = false;
  const r = s.scheduledRuns!.find((t) => t.number === 1406)!;
  s.time = r.due;
  for (let i = 0; i < 970 * 20; i++) tick(s);
  expect(r.phase).toBe('preparing');
  expect(
    automaticConsist(
      s,
      s.consists.find((c) => c.id === r.consistId)!,
    ),
  ).toBe(false);
});
