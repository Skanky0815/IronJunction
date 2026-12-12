import { loadingWorld } from '../../src/test-levels/loading-world';
import { expect, it } from 'vitest';
import { t3BeforeA } from '../helpers/west-entry';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import {
  consistVmax,
  DIVERGING_LIMIT,
  KMH,
  SERVICE_BRAKE,
  SHUNTING_LIMIT,
  pathRestrictions,
  speedLimit,
} from '../../src/simulation/speed-profile';
import { SIGNAL_STOP_DISTANCE } from '../../src/simulation/stop-distance';
import { cancelNeighbourSupply } from '../helpers/cargo';

it('begrenzt die Übergabe auf ihre Verbands-Vmax und Rangierfahrten auf 25 km/h', () => {
  const s = loadingWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  cancelNeighbourSupply(s);
  applyCommand(s, { type: 'buyVehicle', model: 'G · Gedeckter Verbandswagen' });
  applyCommand(s, { type: 'requestFreight' });
  const max: Record<string, number> = {};
  let vmax = Infinity;
  for (let i = 0; i < 40000 && s.freight!.phase !== 'clearingWest'; i++) {
    tick(s);
    for (const c of s.consists) {
      if (c.offstage || c.speed === 0) continue;
      if (c.id === s.freight!.consistId && c.movementMode === 'train')
        vmax = Math.min(vmax, consistVmax(s, c).limit);
      const edge = locate(s.network, c.path, c.head).edgeId;
      const key = `${c.movementMode}:${edge}`;
      max[key] = Math.max(max[key] ?? 0, c.speed);
      if (c.movementMode === 'shunt')
        expect(c.speed).toBeLessThanOrEqual(SHUNTING_LIMIT + 1e-9);
    }
  }
  expect(vmax).toBeGreaterThanOrEqual(30 * KMH);
  expect(max['train:approachEast']).toBeGreaterThan(29.5 * KMH);
  expect(max['train:approachEast']).toBeLessThanOrEqual(vmax + 1e-9);
  expect(max['train:g4']).toBeLessThanOrEqual(40 * KMH + 1e-9);
});

it('begrenzt abzweigende Weichen auf 40 km/h und bremst vorausschauend davor', () => {
  const s = createWorld();
  const c = s.consists[0];
  s.vehicles['lok-01'].maxSpeed = 100;
  c.movementMode = 'train';
  c.path = [
    { edgeId: 'west', direction: 1 },
    { edgeId: 'ab', direction: 1 },
  ];
  c.head = 100;
  c.target = s.network.edges.west.geometry.length + 60;
  const turnout = pathRestrictions(s.network, c.path).find(
    (r) => r.limit === DIVERGING_LIMIT,
  )!;
  expect(turnout).toBeDefined();
  const straight = pathRestrictions(s.network, [
    { edgeId: 'west', direction: 1 },
    { edgeId: 'g1', direction: 1 },
  ]);
  expect(straight.some((r) => r.limit === DIVERGING_LIMIT)).toBe(false);
  const ahead = turnout.from - c.head;
  expect(speedLimit(s, c)).toBeCloseTo(
    Math.min(
      60 * KMH,
      Math.sqrt(DIVERGING_LIMIT ** 2 + 2 * SERVICE_BRAKE * ahead),
    ),
    6,
  );
  c.head = turnout.from + 1;
  expect(speedLimit(s, c)).toBeCloseTo(DIVERGING_LIMIT, 9);
});

it('hält Zugfahrten mit Abstand vor dem Signal an', () => {
  const s = createWorld(),
    c = t3BeforeA(s);
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  for (let i = 0; i < 4000 && c.target !== null; i++) tick(s);
  const a = s.network.signals.find((sig) => sig.id === 'A')!;
  expect(c.signalWait?.signalId).toBe('A');
  expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(
    a.position.distance - a.position.direction * SIGNAL_STOP_DISTANCE,
    9,
  );
});
