import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { signalAspect } from '../../src/simulation/signalling';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import type { Command, GameState, Leg } from '../../src/shared/types';

const SHED: Leg[] = [{ edgeId: 'goodsShed', direction: -1 }];

function coalTrain(mode: 'manual' | 'automatic') {
  const s = createWorld();
  const c = s.consists.find((x) => x.id === 'c1')!;
  const wagons = s.consists.find((x) => x.id === 'c2')!;
  c.vehicleIds = [...wagons.vehicleIds, ...c.vehicleIds];
  s.consists = s.consists.filter((x) => x !== wagons);
  Object.assign(c, { path: SHED, head: 150 });
  applyCommand(s, { type: 'interlockingMode', mode });
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'shunt' });
  const drive = (edgeId: string, distance: number) =>
    applyCommand(s, { type: 'driveTo', consistId: c.id, edgeId, distance });
  const edge = () => locate(s.network, c.path, c.head).edgeId;
  return { s, c, drive, edge };
}

function run(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(s);
}

function clear(s: GameState, signalId: string) {
  const commands: Command[] = [
    { type: 'lockDetectedRoute', signalId },
    { type: 'signal', signalId, enabled: true },
  ];
  for (const command of commands) applyCommand(s, command);
}

it('bietet Rangierfahrstraßen zur Ladestraße und zum Güterschuppen', () => {
  const routes = routeCatalog(createWorld().network, 'Fo').map(
    (r) => `${r.signalId}>${r.edgeId}`,
  );
  expect(routes).toEqual(
    expect.arrayContaining(['SpG>townCoal', 'SpO>goodsShed']),
  );
});

it.each([
  ['townCoal', 65],
  ['freeRamp', 45],
] as const)(
  'fährt nach Halt vor Hs G mit gestellter Fahrstraße nach %s und zurück',
  (edgeId, distance) => {
    const { s, c, drive, edge } = coalTrain('manual');
    drive(edgeId, distance);
    run(s, 60);
    expect(c.signalWait?.signalId).toBe('SpG');
    expect(edge()).toBe('goodsShed');
    clear(s, 'SpG');
    expect(signalAspect(s, 'SpG')).toBe('proceed');
    run(s, 120);
    expect(c.journey).toBeFalsy();
    expect(locate(s.network, c.path, c.head)).toMatchObject({ edgeId });
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'signal', signalId: 'SpG', enabled: false });
    for (const p of [...s.preparedRoutes])
      applyCommand(s, { type: 'releasePreparedRoute', routeId: p.id });
    applyCommand(s, { type: 'reverse', consistId: c.id });
    drive('goodsShed', 150);
    run(s, 120);
    expect(edge()).toBe('goodsShed');
    expect(c.journey).toBeFalsy();
  },
);

it('stellt die Ladestraße im Automatikbetrieb selbst ein', () => {
  const { s, c, drive, edge } = coalTrain('automatic');
  drive('townCoal', 65);
  run(s, 120);
  expect(edge()).toBe('townCoal');
  expect(c.journey).toBeFalsy();
});

it('sperrt Hs G, solange Fo 1 zum Gleis 5 zeigt', () => {
  const { s, c, drive, edge } = coalTrain('manual');
  applyCommand(s, { type: 'switch', switchId: 'W22' });
  drive('townCoal', 65);
  clear(s, 'SpG');
  run(s, 120);
  expect(edge()).toBe('goodsShed');
  expect(c.journey).toBeTruthy();
});
