import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { LINE_TRAVEL_TIME, lineStatus } from '../../src/simulation/line-blocks';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';

function until(s: GameState, done: () => boolean, max = 60000) {
  for (let i = 0; i < max && !done(); i++) tick(s);
  expect(done(), JSON.stringify(s.passenger)).toBe(true);
}
function park(s: GameState) {
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  applyCommand(s, { type: 'switch', switchId: 'W07' });
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'depot',
    distance: s.network.edges.depot.geometry.length - 20,
  });
  until(s, () => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
}

it('hält die Strecke nach der Ausfahrt bis zum Rückblock besetzt und verweigert Gegen- und Folgefahrten', () => {
  const s = createWorld();
  park(s);
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  // Westbound T11 enters from Lindenau (inbound east), leaves to Westhafen.
  until(s, () => s.passenger!.phase === 'arriving');
  expect(lineStatus(s, 'east').direction).toBe('inbound');
  until(s, () => s.passenger!.completedVisits === 1);
  const west = lineStatus(s, 'west');
  expect(west.state).toBe('returning');
  expect(west.direction).toBe('outbound');
  expect(west.returning?.consistId).toBe('personenzug');
  // Save and load keep line state, direction and train identity.
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  // No opposing permission while the line is not returned.
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'inbound',
  });
  expect(s.events.at(-1)?.kind).toBe('warning');
  expect(s.events.at(-1)?.message).toContain('Rückblock von Westhafen');
  expect(lineStatus(s, 'west').direction).toBe('outbound');
  // No following outbound route either.
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const releaseAt = west.returning!.releaseAt;
  // The eastbound return of the T11 waits outside for the Rückblock.
  const reasons = new Set<string>();
  while (s.time < releaseAt - 0.5) {
    tick(s);
    reasons.add(s.passenger!.waitReason);
    expect(s.consists.find((c) => c.id === 'personenzug')!.offstage).toBe(
      'west',
    );
  }
  expect([...reasons].some((r) => r.includes('Rückblock'))).toBe(true);
  for (let i = 0; i < 40; i++) tick(s);
  expect(lineStatus(s, 'west').returning).toBeNull();
  expect(
    s.events.some((e) => e.message.includes('Rückblock von Westhafen')),
  ).toBe(true);
  until(s, () => s.passenger!.stops === 2);
  expect(lineStatus(s, 'west').direction).toBe('inbound');
});

it('erteilt nie gleichzeitig Erlaubnisse für Gegenfahrten auf derselben Strecke', () => {
  const s = createWorld(),
    c = s.consists[0];
  // A train leaves towards Westhafen: outbound permission for the west line.
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, { type: 'reverse', consistId: c.id });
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
  // Inbound permission cannot be taken while the train is on the line.
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'inbound',
  });
  expect(s.events.at(-1)?.message).toContain('besetzt durch T 3');
  expect(lineStatus(s, 'west').direction).toBe('outbound');
  // Once the line is clear again, the permission can change.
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
  expect(lineStatus(s, 'west').state).toBe('free');
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'inbound',
  });
  expect(lineStatus(s, 'west').direction).toBe('inbound');
  expect(s.events.at(-1)?.message).toContain('Einfahrt aus Westhafen');
});

it('weist manipulierte Streckenblöcke beim Laden ab', () => {
  const s = createWorld();
  expect(validateSave(s)).toEqual(s);
  const pending = structuredClone(s);
  pending.lineBlocks[0] = {
    id: 'east',
    direction: 'outbound',
    returning: { consistId: 'c1', releaseAt: s.time + 10 },
  };
  expect(() => validateSave(pending)).toThrow('Rückblock');
  const tooLong = structuredClone(s);
  tooLong.lineBlocks[1].direction = 'sideways' as 'inbound';
  expect(() => validateSave(tooLong)).toThrow('Streckenblock');
  expect(LINE_TRAVEL_TIME).toBe(180);
});
