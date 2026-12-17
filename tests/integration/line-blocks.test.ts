import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { lineStatus } from '../../src/simulation/line-blocks';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';

function until(s: GameState, done: () => boolean, max = 60000) {
  for (let i = 0; i < max && !done(); i++) tick(s);
  expect(done(), JSON.stringify(s.passenger)).toBe(true);
}
function park(s: GameState) {
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
}

it('führt den ausgefahrenen Zug auf der Außenstrecke und verweigert die Gegenfahrt, bis er angekommen ist', () => {
  const s = createWorld();
  park(s);
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  until(s, () => s.passenger!.phase === 'arriving');
  expect(lineStatus(s, 'east').direction).toBe('inbound');
  until(s, () => s.passenger!.completedVisits === 1);
  const west = lineStatus(s, 'west');
  expect(west.state).toBe('line');
  expect(west.direction).toBe('outbound');
  expect(west.trains.map((t) => t.consistId)).toEqual(['personenzug']);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'inbound',
  });
  expect(s.events.at(-1)?.kind).toBe('warning');
  expect(s.events.at(-1)?.message).toContain('Gegenzug');
  expect(lineStatus(s, 'west').direction).toBe('outbound');
  let last = 0;
  while (lineStatus(s, 'west').trains.length) {
    tick(s);
    const position = lineStatus(s, 'west').trains[0]?.position ?? Infinity;
    expect(position).toBeGreaterThanOrEqual(last);
    last = position;
    expect(s.consists.find((c) => c.id === 'personenzug')!.offstage).toBe(
      'west',
    );
  }
  expect(
    s.events.some(
      (e) =>
        e.radio?.from === 'Gustav Martens · Fdl Westhafen' &&
        e.message.includes('Strecke Westhafen–Falkenried wieder frei'),
    ),
  ).toBe(true);
  until(s, () => s.passenger!.stops === 2);
  expect(lineStatus(s, 'west').direction).toBe('neutral');
});

it('erteilt nie gleichzeitig Erlaubnisse für Gegenfahrten auf derselben Strecke', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, { type: 'reverse', consistId: c.id });
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'outbound',
  });
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'lead',
    distance: 250,
  });
  expect(c.target).not.toBeNull();
  expect(lineStatus(s, 'west').direction).toBe('outbound');
  for (let i = 0; i < 20000 && c.target !== null; i++) tick(s);
  expect(
    occupancy(s).some((o) => o.consistId === c.id && o.edgeId === 'lead'),
  ).toBe(true);
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'inbound',
  });
  expect(s.events.at(-1)?.message).toContain('besetzt durch T 3');
  expect(lineStatus(s, 'west').direction).toBe('outbound');
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
  applyCommand(s, { type: 'reverse', consistId: c.id });
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'west',
    distance: 150,
  });
  for (let i = 0; i < 20000 && c.target !== null; i++) tick(s);
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
  expect(lineStatus(s, 'west').state).toBe('pending');
  applyCommand(s, { type: 'returnBlock', lineId: 'west', consistId: c.id });
  expect(lineStatus(s, 'west').state).toBe('free');
  expect(lineStatus(s, 'west').direction).toBe('neutral');
});

it('weist manipulierte Streckenblöcke beim Laden ab', () => {
  const s = createWorld();
  expect(validateSave(s)).toEqual(s);
  const pending = structuredClone(s);
  pending.lineBlocks[0] = {
    id: 'east',
    direction: 'outbound',
    trains: [
      { consistId: 'c1', direction: 'outbound', position: 10, speed: 0 },
    ],
    offers: [],
    requests: [],
    accepted: ['c1'],
    arrivals: [],
  };
  expect(() => validateSave(pending)).toThrow('Außenstrecke');
  const offered = structuredClone(s);
  offered.lineBlocks[0].offers = [
    { consistId: 'c1', granted: false },
    { consistId: 'c1', granted: true },
  ];
  expect(() => validateSave(offered)).toThrow('Zugangebote');
  const tooLong = structuredClone(s);
  tooLong.lineBlocks[1].direction = 'sideways' as 'inbound';
  expect(() => validateSave(tooLong)).toThrow('Streckenblock');
});

it('bewahrt den offenen Vorblock und sperrt Folgefahrten bis zur Bedienung', () => {
  const s = createWorld();
  const line = s.lineBlocks.find((l) => l.id === 'east')!;
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 1800 });
  const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
  line.direction = 'outbound';
  line.block = { kind: 'sent', consistId: c.id, label: 'P 803' };

  const restored = validateSave(structuredClone(s));
  const command = {
    type: 'forwardBlock',
    lineId: line.id,
    consistId: c.id,
  } as const;
  applyCommand(restored, {
    type: 'requestLinePermission',
    lineId: line.id,
    direction: 'outbound',
  });
  expect(restored.events.at(-1)?.kind).toBe('warning');
  applyCommand(restored, { ...command, consistId: 'falsch' });
  expect(lineStatus(restored, line.id).operation?.kind).toBe('sent');
  applyCommand(restored, command);
  expect(lineStatus(restored, line.id).operation?.kind).toBe('forwarded');
  applyCommand(restored, command);
  expect(restored.events.at(-1)?.kind).toBe('warning');
  tick(restored);
  expect(lineStatus(restored, line.id).direction).toBe('neutral');
});
