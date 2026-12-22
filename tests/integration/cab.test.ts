import {
  radioYard,
  harbourRadio,
} from '../../src/test-levels/levels/cab-radio';
import { clearNight } from '../../src/simulation/day-end-reset';
import { cabStartReason } from '../../src/simulation/cab-start';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { t11CabState } from '../../src/test-levels/levels/e2e-t11-cab';
import { cabAcceleration, restoreCab } from '../../src/simulation/cab';
import { SERVICE_BRAKE } from '../../src/simulation/motion';
import { makeReservation } from '../../src/simulation/signalling';
import { requestFreight } from '../../src/simulation/freight';
import { expect, it } from 'vitest';
import type { CabAction } from '../../src/shared/protocol';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  locate,
  occupancy,
  vehiclePoses,
  consistLength,
} from '../../src/simulation/track';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import { bufferStopSetback } from '../../src/shared/buffer-stop';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';

const locomotiveId = 'lok-01';
function cab(s: GameState, ...actions: CabAction[]) {
  for (const action of actions)
    applyCommand(s, { type: 'cab', locomotiveId, action });
}
function run(s: GameState, seconds: number) {
  s.paused = false;
  for (let i = 0; i < 20 * seconds; i++) tick(s);
}
function start(s: GameState, distance = 100) {
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: 75 },
    { kind: 'route', edgeId: 'zufahrt', distance },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 100 },
  );
}
it('calls the remaining distances once each up to the chosen stop', () => {
  const s = testgleisState();
  start(s, 90);
  run(s, 25);
  expect(
    s.events
      .filter((e) => e.radio?.line?.id === 'shunt-distance')
      .map((e) => e.message),
  ).toEqual(['Noch 10 Meter!', 'Noch 5 Meter!', 'Noch 2!', 'Stopp!']);
});
it('coasts, rejects a moving reversal and handoff, and needs fresh input after reset', () => {
  const s = testgleisState(),
    c = s.consists[0];
  start(s);
  run(s, 4);
  const speed = c.speed;
  expect(speed).toBeGreaterThan(0);
  cab(
    s,
    { kind: 'throttle', value: 0 },
    { kind: 'direction', value: -75 },
    { kind: 'return' },
  );
  run(s, 1);
  expect(c.speed).toBeCloseTo(speed - 0.01);
  expect(c.cab?.direction).toBe(75);
  cab(s, { kind: 'throttle', value: 2 }, { kind: 'reset' });
  run(s, 6);
  expect(c.speed).toBe(0);
  expect(c.cab?.throttle).toBe(0);
  expect(s.reservations).toHaveLength(0);
});
it('refuses foreign locomotives and cannot move in neutral', () => {
  const s = testgleisState(),
    c = s.consists[0];
  const v = s.vehicles[locomotiveId],
    owner = v.owner;
  v.owner = 'fremd';
  start(s);
  expect(c.cab).toBeUndefined();
  v.owner = owner;
  cab(
    s,
    { kind: 'take' },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 100 },
  );
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'zufahrt',
    distance: 100,
  });
  run(s, 1);
  expect(c.head).toBe(60);
  expect(c.target).toBeNull();
});
it('passes the shunting limit without a permit and reverses without a position jump', () => {
  const s = testgleisState(),
    c = s.consists[0];
  const pos = vehiclePoses(s)[0];
  cab(s, { kind: 'take' }, { kind: 'direction', value: -75 });
  expect(vehiclePoses(s)[0].x).toBeCloseTo(pos.x);
  cab(
    s,
    { kind: 'route', edgeId: 'zufahrt', distance: 22 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 100 },
  );
  run(s, 20);
  expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(22);
  expect(c.speed).toBe(0);
  expect(s.shuntPermits).toHaveLength(0);
});
it('passes a closed ground signal on the way to a chosen target', () => {
  const s = testgleisState(),
    c = s.consists[0];
  const sig = s.network.signals.find((x) => x.kind === 'ground')!;
  sig.enabled = false;
  sig.position = { edgeId: 'zufahrt', distance: 95, direction: 1 };
  start(s);
  run(s, 25);
  expect(c.head).toBeCloseTo(100);
  expect(sig.enabled).toBe(false);
  expect(c.speed).toBe(0);
  expect(c.target).toBeNull();
});
function handCouple(wagonIds: string[]) {
  const s = testgleisState(),
    [c, w] = s.consists;
  w.path = structuredClone(c.path);
  w.head = c.head + consistLength(s, w) + 2;
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId,
    steps: [
      { kind: 'couple', wagonIds, label: 'Wagen' },
      { kind: 'drive', edgeId: 'zufahrt', distance: 110, label: 'Vorziehen' },
    ],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId });
  start(s);
  run(s, 10);
  expect(c.head).toBeCloseTo(62);
  applyCommand(s, { type: 'couple', consistId: c.id });
  run(s, 90);
  expect(c.vehicleIds).toHaveLength(4);
  applyCommand(s, { type: 'startShunting', locomotiveId });
  expect(s.shunting[0].status).toBe('paused');
  cab(s, { kind: 'return' });
  run(s, 1);
  expect(c.target).toBeNull();
  applyCommand(s, { type: 'startShunting', locomotiveId });
  return s;
}
it('only skips the manually completed coupling once on explicit resume', () => {
  const s = handCouple(['wagen-01', 'wagen-02', 'wagen-03']);
  expect(s.shunting[0]).toMatchObject({ current: 1, status: 'running' });
  run(s, 1);
  expect(s.consists[0].speed).toBeGreaterThan(0);
  expect(s.shunting[0].current).toBe(1);
});
it('requires replanning after unexpected wagons were added', () => {
  const s = handCouple(['wagen-01']);
  expect(s.shunting[0].status).toBe('paused');
  expect(s.shunting[0].reason).toMatch(/neu planen/);
});
it('restores a secured cab without restoring power', () => {
  const s = createWorld();
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: 75 },
    { kind: 'brake', value: 0 },
  );
  run(s, 1);
  const loaded = validateSave(structuredClone(s));
  const b = loaded.consists.find((c) => c.cab)!.cab!;
  expect(b).toMatchObject({
    pipeBar: s.consists.find((c) => c.cab)!.cab!.pipeBar,
    trainBar: s.consists.find((c) => c.cab)!.cab!.trainBar,
    brake: 100,
    throttle: 0,
  });
});

it.each([
  { pipeBar: 0 },
  { trainBar: 3.81 },
  { directBar: -1 },
  { trainBar: NaN },
])('rejects invalid pressure %o', (patch) => {
  const s = testgleisState();
  cab(s, { kind: 'take' });
  Object.assign(s.consists[0].cab!, patch);
  expect(() => restoreCab(s)).toThrow('Ungültige Loksteuerung.');
});
it('rejects a conflicting reservation without displacing its owner', () => {
  const s = testgleisState();
  const [c, w] = s.consists;
  w.path = structuredClone(c.path);
  w.head = 145;
  const reservation = makeReservation(s, { ...w, head: 82, target: 95 });
  s.reservations.push(reservation);
  start(s);
  expect(c.target).toBeNull();
  expect(s.reservations).toEqual([reservation]);
  expect(c.cab?.throttle).toBe(0);
});
it('does not take over a locomotive assigned to the freight service', () => {
  const s = loadingWorld();
  requestFreight(s);
  const id = s.freight!.locomotiveId;
  const c = s.consists.find((x) => x.vehicleIds.includes(id))!;
  const v = s.vehicles[id];
  v.model = s.vehicles[locomotiveId].model;
  v.owner = s.vehicles[locomotiveId].owner;
  c.movementMode = 'shunt';
  applyCommand(s, { type: 'cab', locomotiveId: id, action: { kind: 'take' } });
  expect(c.cab).toBeUndefined();
});

for (const [label, create] of [
  ['T 3', testgleisState],
  ['T 11 + Pw3', t11CabState],
] as const) {
  it(
    label + ' builds and releases pressure in bounded steps while stationary',
    () => {
      const s = create(),
        c = s.consists[0];
      cab(s, { kind: 'take' }, { kind: 'brake', value: 0 });
      const b = c.cab!;
      expect(b).toMatchObject({ pipeBar: 3.5, trainBar: 3.8, directBar: 0 });
      run(s, 1);
      expect(b.pipeBar).toBeCloseTo(4.25);
      expect(b.trainBar).toBeCloseTo((3.8 * 2) / 3);
      run(s, 2);
      expect(b).toMatchObject({ pipeBar: 5, trainBar: 0 });
      cab(s, { kind: 'brake', value: 50 });
      run(s, 1);
      expect(b.pipeBar).toBeCloseTo(4.25);
      expect(b.trainBar).toBeCloseTo(1.9);
      expect(cabAcceleration(s, c, 0)).toBeCloseTo(-SERVICE_BRAKE / 2);
      cab(s, { kind: 'locoBrake', value: 100 });
      run(s, 1);
      expect(b.pipeBar).toBeCloseTo(4.25);
      const loco = s.vehicles[locomotiveId];
      const mass = c.vehicleIds.reduce(
        (sum, id) => sum + s.vehicles[id].weight + s.vehicles[id].load,
        0,
      );
      expect(cabAcceleration(s, c, 0)).toBeCloseTo(
        -SERVICE_BRAKE * (0.5 + (0.5 * (loco.weight + loco.load)) / mass),
      );
      cab(s, { kind: 'brake', value: 100 });
      run(s, 2);
      expect(b).toMatchObject({ pipeBar: 3.5, trainBar: 3.8, directBar: 3.8 });
      expect(cabAcceleration(s, c, 0)).toBeCloseTo(-SERVICE_BRAKE);
      expect(c.speed).toBe(0);
    },
  );
}
it('keeps both brake controls independent of power, neutral and parking', () => {
  const s = testgleisState(),
    c = s.consists[0];
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: 75 },
    { kind: 'throttle', value: 50 },
  );
  run(s, 1);
  expect(c.speed).toBe(0);
  expect(c.cab?.throttle).toBe(50);
  cab(s, { kind: 'brake', value: 0 }, { kind: 'locoBrake', value: 20 });
  run(s, 5);
  expect(c.speed).toBeGreaterThan(0);
  expect(c.cab).toMatchObject({ brake: 0, locoBrake: 20, throttle: 50 });
  cab(s, { kind: 'locoBrake', value: 0 }, { kind: 'throttle', value: 0 });
  run(s, 1);
  expect(c.cab).toMatchObject({
    brake: 0,
    locoBrake: 0,
    trainBar: 0,
    directBar: 0,
  });
  cab(s, { kind: 'direction', value: 0 });
  expect(c.cab?.brake).toBe(0);
});
it('leaves released valves alone on reaching a stop or clearing a route', () => {
  const s = testgleisState(),
    c = s.consists[0];
  start(s, 90);
  run(s, 25);
  expect(c.cab).toMatchObject({ brake: 0, locoBrake: 0, throttle: 0 });
  cab(
    s,
    { kind: 'route', edgeId: 'zufahrt', distance: 100 },
    { kind: 'direction', value: 0 },
  );
  expect(c.target).toBeNull();
  expect(c.cab).toMatchObject({
    brake: 0,
    locoBrake: 0,
    pipeBar: 5,
    trainBar: 0,
  });
});
it('scales independent braking by locomotive mass and never doubles train braking', () => {
  const s = testgleisState(),
    [c, w] = s.consists;
  cab(
    s,
    { kind: 'take' },
    { kind: 'brake', value: 0 },
    { kind: 'locoBrake', value: 100 },
  );
  run(s, 4);
  expect(cabAcceleration(s, c, 0)).toBeCloseTo(-SERVICE_BRAKE);
  c.vehicleIds.push(...w.vehicleIds);
  s.consists.pop();
  const mass = c.vehicleIds.reduce(
    (sum, id) => sum + s.vehicles[id].weight + s.vehicles[id].load,
    0,
  );
  expect(cabAcceleration(s, c, 0)).toBeCloseTo(
    (-SERVICE_BRAKE * s.vehicles[locomotiveId].weight) / mass,
  );
  cab(s, { kind: 'brake', value: 100 });
  run(s, 3);
  expect(cabAcceleration(s, c, 0)).toBeCloseTo(
    (-SERVICE_BRAKE * s.vehicles[locomotiveId].weight) / mass,
  );
});

it('applies intermediate brake percentages without adding both forces on the locomotive', () => {
  const s = testgleisState(),
    c = s.consists[0];
  cab(
    s,
    { kind: 'take' },
    { kind: 'brake', value: 36 },
    { kind: 'locoBrake', value: 61 },
  );
  run(s, 4);
  expect(cabAcceleration(s, c, 0)).toBeCloseTo(-SERVICE_BRAKE * 0.61);
  cab(s, { kind: 'locoBrake', value: 13 });
  run(s, 4);
  expect(cabAcceleration(s, c, 0)).toBeCloseTo(-SERVICE_BRAKE * 0.36);
  cab(s, { kind: 'step', lever: 'brake', delta: -1 });
  run(s, 4);
  expect(cabAcceleration(s, c, 0)).toBeCloseTo(-SERVICE_BRAKE * 0.35);
});
function freeDrive(s: GameState, direction: 1 | -1 = 1) {
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: direction * 75 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 100 },
  );
}
it('renews a rolling reservation without a destination or changing points', () => {
  const s = testgleisState(),
    c = s.consists[0];
  const points = s.network.switches.map((sw) => sw.active);
  freeDrive(s);
  const first = s.reservations[0];
  expect(first.phase).toBe('active');
  run(s, 13);
  expect(c.target).toBeGreaterThan(first.end);
  expect(s.reservations).toHaveLength(1);
  expect(s.reservations[0].headAtStart).toBe(first.headAtStart);
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
  cab(s, { kind: 'throttle', value: 0 }, { kind: 'brake', value: 100 });
  run(s, 14);
  expect(c.speed).toBe(0);
  expect(c.cab?.rolling).toBeUndefined();
  expect(s.reservations).toHaveLength(0);
});
it('continues beyond the shunting limit to the buffer stop', () => {
  const s = testgleisState(),
    c = s.consists[0];
  freeDrive(s, -1);
  run(s, 25);
  expect(s.events.some((e) => e.radio?.line?.id === 'shunt-distance')).toBe(
    false,
  );
  expect(c.speed).toBe(0);
  expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(
    bufferStopSetback(),
  );
  expect(s.shuntPermits).toHaveLength(0);
});
it('passes a closed signal above the shunting and track speed limits', () => {
  const s = testgleisState(),
    c = s.consists[0];
  const sig = s.network.signals.find((x) => x.kind === 'ground')!;
  sig.enabled = false;
  sig.position = { edgeId: 'zufahrt', distance: 142, direction: 1 };
  s.network.edges.zufahrt.speedLimit = 3;
  freeDrive(s);
  run(s, 20);
  expect(c.head).toBeGreaterThan(142);
  expect(c.speed * 3.6).toBeGreaterThan(25);
  expect(c.cab?.throttle).toBe(100);
  expect(sig.enabled).toBe(false);
  expect(s.reservations[0].signals).toEqual([]);
});
it('approaches standing wagons buffer to buffer without selecting them', () => {
  const s = testgleisState(),
    [c, w] = s.consists;
  w.path = structuredClone(c.path);
  w.head = c.head + consistLength(s, w) + 3;
  freeDrive(s);
  run(s, 10);
  expect(c.head).toBeCloseTo(63);
  expect(c.speed).toBe(0);
  expect(c.stopReason).toBe('occupied');
});

it('adjusts cutoff under power without reversing a moving locomotive', () => {
  const s = testgleisState(),
    c = s.consists[0];
  freeDrive(s);
  run(s, 4);
  cab(s, { kind: 'direction', value: 30 }, { kind: 'throttle', value: 50 });
  expect(cabAcceleration(s, c, 1)).toBeCloseTo((0.2 * c.cab!.boilerBar) / 12);
  cab(s, { kind: 'direction', value: -25 });
  expect(c.cab?.direction).toBe(30);
  cab(s, { kind: 'direction', value: 0 });
  expect(c.cab?.throttle).toBe(0);
  expect(c.speed).toBeGreaterThan(0);
});

it('vents steam on demand and rebuilds boiler pressure when coasting', () => {
  const s = testgleisState(),
    c = s.consists[0];
  cab(s, { kind: 'take' }, { kind: 'brake', value: 0 });
  run(s, 4);
  cab(
    s,
    { kind: 'direction', value: 75 },
    { kind: 'throttle', value: 100 },
    { kind: 'drains' },
  );
  expect(cabAcceleration(s, c, 1)).toBeCloseTo(0.85);
  run(s, 3);
  const low = c.cab!.boilerBar;
  expect(low).toBeLessThan(12);
  cab(s, { kind: 'drains' }, { kind: 'throttle', value: 0 });
  run(s, 2);
  expect(c.cab!.drainsOpen).toBe(false);
  expect(c.cab!.boilerBar).toBeGreaterThan(low);
});

it('rejects takeover and restoration when the locomotive has no cab profile', () => {
  const s = testgleisState(),
    v = s.vehicles[locomotiveId];
  const model = v.model;
  v.model = 'Unbekannte Lok';
  cab(s, { kind: 'take' });
  expect(s.consists[0].cab).toBeUndefined();
  v.model = model;
  cab(s, { kind: 'take' });
  expect(s.consists[0].cab).toBeDefined();
  v.model = 'Unbekannte Lok';
  expect(() => restoreCab(s)).toThrow('Ungültige Loksteuerung.');
});

it('drives an owned T 11 and keeps the Pw3 behind it during free running', () => {
  const s = t11CabState(),
    c = s.consists[0];
  const [loco, van] = c.vehicleIds.map((id) => s.vehicles[id]);
  expect(loco.model).toBe('Preußische T 11');
  expect(van.number).toContain('Pw3');
  const head = c.head;
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: 55 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 45 },
  );
  run(s, 5);
  expect(c.head).toBeGreaterThan(head);
  expect(c.cab?.boilerBar).toBeLessThan(12);
  expect(c.vehicleIds).toEqual([loco.id, van.id]);
  cab(s, { kind: 'brake', value: 100 });
  run(s, 6);
  expect(c.speed).toBe(0);
  expect(c.cab?.throttle).toBe(45);
  cab(s, { kind: 'return' });
  expect(c.cab).toBeUndefined();
});

it('resets cab power and the old route when the night clears reservations', () => {
  const s = testgleisState(),
    c = s.consists[0];
  start(s);
  run(s, 4);
  expect(c.speed).toBeGreaterThan(0);
  clearNight(s);
  expect(c.cab).toMatchObject({ throttle: 0, brake: 100 });
  expect(c.cab?.mapTarget).toBeUndefined();
  expect(c.target).toBeNull();
  expect(s.reservations).toHaveLength(0);
  const head = c.head;
  cab(s, { kind: 'brake', value: 0 });
  run(s, 4);
  expect(c.head).toBe(head);
  cab(s, { kind: 'step', lever: 'throttle', delta: 1 });
  run(s, 1);
  expect(c.head).toBeGreaterThan(head);
  expect(s.reservations.find((r) => r.consistId === c.id)?.phase).toBe(
    'active',
  );
});

for (const [label, create] of [
  ['T3', testgleisState],
  ['T11 + Pw3', t11CabState],
] as const) {
  it(
    label + ' restarts with the regulator held open through two brake cycles',
    () => {
      const s = create(),
        c = s.consists[0];
      freeDrive(s);
      run(s, 4);
      for (let cycle = 0; cycle < 2; cycle++) {
        expect(c.speed).toBeGreaterThan(0);
        cab(s, { kind: 'brake', value: 100 });
        run(s, 18);
        expect(c.speed).toBe(0);
        expect(c.cab).toMatchObject({ throttle: 100, trainBar: 3.8 });
        const head = c.head;
        cab(s, { kind: 'brake', value: 0 });
        run(s, 0.05);
        expect(c.cab).toMatchObject({ throttle: 100, brake: 0, locoBrake: 0 });
        expect(cabStartReason(s, c)).toContain('Druck sinkt noch');
        run(s, 4);
        expect(c.cab).toMatchObject({ trainBar: 0, directBar: 0 });
        expect(c.head).toBeGreaterThan(head);
        expect(c.speed).toBeGreaterThan(0);
        noCabOverlap(s, c);
      }
    },
  );
  it(
    label + ' restarts twice after full stops and reverses only at rest',
    () => {
      const s = create(),
        c = s.consists[0];
      cab(s, { kind: 'take' });
      for (const direction of [75, 75, -75]) {
        cab(
          s,
          { kind: 'direction', value: direction },
          { kind: 'brake', value: 0 },
        );
        run(s, 4);
        expect(c.cab).toMatchObject({ trainBar: 0, directBar: 0, pipeBar: 5 });
        const head = c.head;
        cab(s, { kind: 'throttle', value: 100 });
        run(s, 2);
        expect(c.head).toBeGreaterThan(head);
        expect(c.speed).toBeGreaterThan(0);
        expect(s.vehicles[locomotiveId].facing).toBe(Math.sign(direction));
        cab(s, { kind: 'throttle', value: 0 }, { kind: 'brake', value: 100 });
        run(s, 6);
        expect(c.speed).toBe(0);
        noCabOverlap(s, c);
      }
    },
  );
}
function noCabOverlap(s: GameState, c: GameState['consists'][number]) {
  expect(new Set(c.vehicleIds).size).toBe(c.vehicleIds.length);
  expect(c.head).toBeGreaterThanOrEqual(consistLength(s, c));
  const parts = occupancy(s);
  for (const a of parts)
    for (const b of parts)
      if (a.edgeId === b.edgeId && a.vehicleId < b.vehicleId)
        expect(
          Math.min(a.high, b.high) - Math.max(a.low, b.low),
        ).toBeLessThanOrEqual(1e-6);
}
it('explains why the independent brake still holds with the train brake released', () => {
  const s = testgleisState(),
    c = s.consists[0];
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: 75 },
    { kind: 'brake', value: 0 },
    { kind: 'locoBrake', value: 100 },
  );
  run(s, 4);
  cab(s, { kind: 'throttle', value: 100 });
  run(s, 1);
  expect(c.speed).toBe(0);
  expect(cabStartReason(s, c)).toContain('Lokbremse 3,80 bar');
  cab(s, { kind: 'locoBrake', value: 0 });
  expect(cabStartReason(s, c)).toContain('Druck sinkt');
  run(s, 2);
  expect(c.speed).toBeGreaterThan(0);
  expect(cabStartReason(s, c)).toBeUndefined();
});

it('restarts on the same radio clearance after an intermediate stop', () => {
  const s = radioYard(),
    c = s.consists[0];
  cab(
    s,
    { kind: 'take' },
    { kind: 'request', id: 'track/gleis2' },
    { kind: 'direction', value: 75 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 100 },
  );
  run(s, 6);
  expect(c.speed).toBeGreaterThan(0);
  const target = c.target;
  cab(s, { kind: 'throttle', value: 0 }, { kind: 'brake', value: 100 });
  run(s, 8);
  expect(c.speed).toBe(0);
  expect(c.cab?.request?.phase).toBe('granted');
  const head = c.head;
  cab(s, { kind: 'brake', value: 0 }, { kind: 'throttle', value: 100 });
  run(s, 5);
  expect(c.target).toBe(target);
  expect(c.head).toBeGreaterThan(head);
  noCabOverlap(s, c);
});

it('restarts the Westhafen T 16.1 after a stop command', () => {
  const s = harbourRadio();
  const id = 'hafen-t16';
  const c = s.consists.find((item) => item.vehicleIds.includes(id))!;
  const send = (action: CabAction) =>
    applyCommand(s, { type: 'cab', locomotiveId: id, action });
  send({ kind: 'take' });
  send({ kind: 'direction', value: 75 });
  for (let cycle = 0; cycle < 2; cycle++) {
    const head = c.head;
    send({ kind: 'brake', value: 0 });
    send({ kind: 'throttle', value: 100 });
    run(s, 5);
    expect(c.speed, c.status).toBeGreaterThan(0);
    expect(c.head).toBeGreaterThan(head);
    applyCommand(s, { type: 'stop', consistId: c.id });
    run(s, 6);
    expect(c.speed).toBe(0);
    expect(c.target).toBeNull();
    noCabOverlap(s, c);
  }
});
