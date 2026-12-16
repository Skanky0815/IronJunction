import { settleShunter } from '../helpers/uncouple';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate, occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { runCommands, runUntil } from '../helpers/scenario';
import { journeyTarget } from '../../src/simulation/journey-target';
import type { GameState } from '../../src/shared/types';

const front = (s: GameState, id = 'c1') => {
  const c = s.consists.find((c) => c.id === id)!;
  return locate(s.network, c.path, c.head);
};

const footprint = (s: GameState, id = 'c1') =>
  occupancy(s)
    .filter((o) => o.consistId === id)
    .map(
      (o) =>
        `${o.vehicleId}:${o.edgeId}:${o.low.toFixed(3)}-${o.high.toFixed(3)}`,
    )
    .sort();

const idle = (s: GameState) => {
  const c = s.consists[0];
  return !c.journey && !c.reverseGoal && c.target === null && c.speed === 0;
};

function trackFootprints(s: GameState, ticks: number) {
  let last = occupancy(s).filter((o) => o.consistId === 'c1');
  for (let i = 0; i < ticks && !idle(s); i++) {
    tick(s);
    const now = occupancy(s).filter((o) => o.consistId === 'c1');
    for (const o of now) {
      const before = last.find((x) => x.vehicleId === o.vehicleId)!;
      if (before.edgeId === o.edgeId)
        expect(Math.abs(o.low - before.low)).toBeLessThan(1);
    }
    last = now;
  }
}

it('wechselt bei einem Ziel hinter der stehenden Lok selbst die Richtung, ohne Positionssprung', () => {
  const s = createWorld();
  const c = s.consists[0];
  const facing = s.vehicles['lok-01'].facing;
  const before = footprint(s);
  expect(front(s)).toMatchObject({ edgeId: 'west', direction: 1 });
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'west',
    distance: 120,
  });
  expect(footprint(s)).toEqual(before);
  expect(front(s).direction).toBe(-1);
  expect(s.vehicles['lok-01'].facing).toBe(-facing);
  expect(c.journey).toEqual({ edgeId: 'west', distance: 120 });
  expect(
    s.events.some((e) => e.message.includes('Fahrtrichtung gewechselt')),
  ).toBe(true);
  trackFootprints(s, 20000);
  expect(front(s)).toMatchObject({ edgeId: 'west', direction: -1 });
  expect(front(s).distance).toBeCloseTo(120, 6);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});

it('fährt ein Ziel in Fahrtrichtung ohne Richtungswechsel an', () => {
  const s = createWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'west',
    distance: 175,
  });
  expect(front(s).direction).toBe(1);
  expect(
    s.events.some((e) => e.message.includes('Fahrtrichtung gewechselt')),
  ).toBe(false);
  runUntil(s, idle);
  expect(front(s)).toMatchObject({
    edgeId: 'west',
    distance: 175,
    direction: 1,
  });
});

it('bremst eine fahrende Lok mit Betriebsbremsung, wechselt danach die Richtung und fährt zum Ziel', () => {
  const s = createWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 300,
  });
  const c = s.consists[0];
  runUntil(s, () => c.speed > 3);
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'west',
    distance: 60,
  });
  expect(c.reverseGoal).toEqual({ edgeId: 'west', distance: 60 });
  expect(c.status).toBe('Betriebsbremsung');
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  let speed = c.speed;
  while (c.reverseGoal) {
    tick(s);
    if (c.reverseGoal) expect(c.speed).toBeLessThanOrEqual(speed + 1e-9);
    speed = c.speed;
  }
  expect(front(s).direction).toBe(-1);
  trackFootprints(s, 30000);
  expect(front(s)).toMatchObject({ edgeId: 'west', distance: 60 });
  expect(s.events.some((e) => e.message.includes('Sicherungshalt'))).toBe(
    false,
  );
});

it('wechselt auch mit gekuppelten Wagen die Richtung und behält den Fahrzeugbestand', () => {
  const s = createWorld();
  runCommands(s, [{ type: 'interlockingMode', mode: 'automatic' }]);
  runCommands(s, [
    { type: 'driveTo', consistId: 'c1', edgeId: 'g2', distance: 300 },
  ]);
  runUntil(s, idle);
  runCommands(s, [{ type: 'couple', consistId: 'c1' }]);
  settleShunter(s);
  const c = s.consists[0];
  const ids = [...c.vehicleIds].sort();
  expect(ids).toHaveLength(4);
  const before = footprint(s);
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'west',
    distance: 150,
  });
  expect(footprint(s)).toEqual(before);
  expect(c.journey).toBeDefined();
  runUntil(s, idle);
  expect([...c.vehicleIds].sort()).toEqual(ids);
  expect(front(s)).toMatchObject({ edgeId: 'west', distance: 150 });
  expect(
    s.consists.filter((c) => !c.offstage).flatMap((c) => c.vehicleIds),
  ).toHaveLength(7);
});

it('dreht die Lok nicht, wenn das Ziel hinter ihr in dieser Betriebsart unzulässig ist', () => {
  const s = createWorld();
  applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
  const path = structuredClone(s.consists[0].path);
  const facing = s.vehicles['lok-01'].facing;
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'bwLead',
    distance: 60,
  });
  expect(s.events.at(-1)?.message).toContain('nur als Rangierfahrt');
  expect(s.consists[0].path).toEqual(path);
  expect(s.vehicles['lok-01'].facing).toBe(facing);
  expect(s.consists[0].journey).toBeUndefined();
});

it('zeigt während der Bremsung das vorgemerkte Ziel als Fahrtziel', () => {
  const s = createWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 300,
  });
  runUntil(s, () => s.consists[0].speed > 3);
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'west',
    distance: 60,
  });
  expect(journeyTarget(s, s.consists[0])).toMatchObject({
    edgeId: 'west',
    distance: 60,
  });
});
