import { expect, it } from 'vitest';
import type { CabAction } from '../../src/shared/protocol';
import type { Consist, GameState } from '../../src/shared/types';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  CAB_FINES,
  cabLimits,
  judgePassing,
} from '../../src/simulation/cab-violations';
import { validateSave } from '../../src/persistence/save';
import { createWorld } from '../../src/simulation/world';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import { radioYard } from '../../src/test-levels/levels/cab-radio';

const locomotiveId = 'lok-01';

function cab(s: GameState, ...actions: CabAction[]) {
  for (const action of actions)
    applyCommand(s, { type: 'cab', locomotiveId, action });
}
function run(s: GameState, seconds: number) {
  s.paused = false;
  for (let i = 0; i < 20 * seconds; i++) tick(s);
}
function drive(s: GameState, direction: 1 | -1, throttle = 100) {
  cab(
    s,
    { kind: 'direction', value: direction * 75 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: throttle },
  );
}
function halt(s: GameState) {
  cab(s, { kind: 'throttle', value: 0 }, { kind: 'brake', value: 100 });
  run(s, 14);
  expect(s.consists[0].speed).toBe(0);
}
const fines = (s: GameState, code: keyof typeof CAB_FINES) =>
  s.ledger.entries.filter((e) => e.ref?.startsWith(`selbstfahrt:${code}:`));
const comments = (s: GameState) =>
  s.events.filter((e) => e.radio?.role === 'inspector');

function closedSignal(distance = 90) {
  const s = testgleisState();
  const signal = s.network.signals.find((x) => x.kind === 'ground')!;
  signal.position = { edgeId: 'zufahrt', distance, direction: 1 };
  cab(s, { kind: 'take' });
  return s;
}

it('wertet die Haltüberfahrt mit Ort im Kassenbuch und schlichtem Kommentar', () => {
  const s = closedSignal();
  drive(s, 1, 40);
  run(s, 20);
  expect(s.consists[0].head).toBeGreaterThan(90);
  expect(fines(s, 'cab-signal')).toEqual([
    expect.objectContaining({
      amount: -CAB_FINES['cab-signal'],
      category: 'Strafen',
      text: expect.stringContaining('bei Halt überfahren · Testgleis'),
    }),
  ]);
  const [call] = comments(s);
  expect(call.message).toBe('Signal bei Halt überfahren: 50 M Strafe.');
  expect(call.radio?.targets).toEqual([{ kind: 'vehicle', id: locomotiveId }]);
});

it('wertet dasselbe Signal nach Rückfahrt erneut, aber nicht beim Anfahren dahinter', () => {
  const s = closedSignal(75);
  drive(s, 1, 40);
  run(s, 14);
  halt(s);
  expect(s.consists[0].head).toBeGreaterThan(75);
  expect(fines(s, 'cab-signal')).toHaveLength(1);
  drive(s, 1, 40);
  run(s, 5);
  halt(s);
  expect(fines(s, 'cab-signal')).toHaveLength(1);
  drive(s, -1, 40);
  run(s, 20);
  halt(s);
  expect(fines(s, 'cab-signal')).toHaveLength(1);
  drive(s, 1, 40);
  run(s, 25);
  expect(fines(s, 'cab-signal')).toHaveLength(2);
  const turns = comments(s)
    .filter((e) => e.radio!.line!.vars.code === 'cab-signal')
    .map((e) => e.radio!.line!.vars.turn);
  expect(turns).toEqual(['0', '1']);
});

it('achtet an der Rangiergrenze auf die Zustimmung aus dem Stellwerk', () => {
  for (const granted of [true, false]) {
    const s = testgleisState();
    cab(s, { kind: 'take' }, { kind: 'direction', value: -75 });
    applyCommand(s, {
      type: 'shuntPermit',
      consistId: s.consists[0].id,
      markerId: 'Ra',
      granted,
    });
    drive(s, -1);
    run(s, 25);
    expect(fines(s, 'cab-limit')).toHaveLength(granted ? 0 : 1);
  }
});

it('beanstandet eine per Funk zugelassene Fahrt nicht', () => {
  const s = radioYard();
  cab(
    s,
    { kind: 'take' },
    { kind: 'request', id: 'track/gleis2' },
    { kind: 'direction', value: 75 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 50 },
  );
  run(s, 40);
  expect(s.consists[0].cab?.request?.phase).toBe('clear');
  expect(comments(s)).toEqual([]);
});

function exceeding() {
  const s = createWorld();
  cab(s, { kind: 'take' });
  drive(s, 1);
  const c = s.consists.find((c) => c.cab)!;
  for (let i = 0; i < 60 && !c.cab!.speeding; i++) run(s, 1);
  expect(c.cab!.speeding).toBe(true);
  return s;
}

it('wertet eine zusammenhängende Überschreitung auch nach dem Laden nur einmal', () => {
  const s = exceeding();
  expect(fines(s, 'cab-speed')).toHaveLength(1);
  const loaded = validateSave(structuredClone(s));
  run(loaded, 0.5);
  expect(fines(loaded, 'cab-speed')).toHaveLength(1);
  const forged = structuredClone(s);
  forged.consists.find((c) => c.cab)!.cab!.speeding = 1 as never;
  expect(() => validateSave(forged)).toThrow('Ungültige Loksteuerung.');
});

it('erkennt eine neue Überschreitung nach dem Abbremsen', () => {
  const s = testgleisState();
  s.network.edges.zufahrt.speedLimit = 3;
  cab(s, { kind: 'take' });
  expect(cabLimits(s, s.consists[0])).toEqual({ now: 11, ahead: null });
  drive(s, 1);
  run(s, 9);
  expect(fines(s, 'cab-speed')).toHaveLength(1);
  halt(s);
  drive(s, 1);
  run(s, 9);
  expect(fines(s, 'cab-speed')).toHaveLength(2);
});

function facing(s: GameState): Consist {
  const { edgeId, direction, distance } = [
    ...s.network.signals.filter((x) => x.kind === 'ground'),
    ...s.network.stopMarkers.filter((x) => x.kind === 'shuntLimit'),
  ][0].position;
  const length = s.network.edges[edgeId].geometry.length;
  return {
    ...s.consists[0],
    movementMode: 'shunt',
    path: [{ edgeId, direction }],
    head: (direction === 1 ? distance : length - distance) - 0.5,
    cab: { locomotiveId: s.consists[0].vehicleIds[0] } as Consist['cab'],
  };
}

it.each(stationKeys)('lässt Albrecht den Verstoß in %s kommentieren', (id) => {
  const s = startStation(id, false);
  judgePassing(s, facing(s), 1);
  expect(comments(s)).toHaveLength(1);
  expect(comments(s)[0].radio?.speaker).toBe('albrecht-von-hagen');
  expect(s.ledger.entries.at(-1)?.ref).toMatch(/^selbstfahrt:/);
});
