import { expect, it } from 'vitest';
import { levelData, stationKeys } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate, routeTo } from '../../src/simulation/track';
import { switchLockReason } from '../../src/simulation/signalling';
import { pointAt } from '../../src/simulation/interlocking';

const routes = [
  ['falkenried', 'sawLead', 'saw'],
  ['falkenried', 'mineLead', 'mine'],
  ['kleinwalde', 'lead', 'loading'],
  ['westhafen', 'bwz', 'shed'],
  ['westhafen', 'hz2', 'ha'],
  ['westhafen', 'rw', 'r1'],
  ['lindenau', 'lead', 'L5'],
  ['rosenburg', 'sw', 'R3'],
  ['eichenfeld', 'kopf', 'umw'],
] as const;

it('prüft Rangierziele in allen registrierten Stationen', () => {
  expect(new Set(routes.map(([id]) => id))).toEqual(new Set(stationKeys));
});

function setup([id, from, edgeId]: (typeof routes)[number]) {
  const s = startStation(id, false);
  s.paused = false;
  s.interlockingMode = 'manual';
  const engine = levelData(id).stock.primary;
  const c = s.consists.find((train) => train.vehicleIds.includes(engine))!;
  s.consists = [c];
  c.vehicleIds = [engine];
  c.movementMode = 'shunt';
  c.path = [{ edgeId: from, direction: 1 }];
  c.head = Math.max(16, s.network.edges[from].geometry.length - 50);
  const goal = { edgeId, distance: 45 };
  const front = locate(s.network, c.path, c.head);
  const path = routeTo(s.network, front, edgeId, goal.distance, 'all')!.legs;
  const points = path
    .slice(1)
    .flatMap((leg, i) => pointAt(s, path[i], leg) ?? []);
  for (const point of points)
    s.network.switches.find((sw) => sw.id === point.id)!.active = point.branch;
  if (id === 'eichenfeld')
    s.network.switches.find((sw) => sw.id === 'W2')!.active = 'umo';
  const last = points.at(-1)!;
  const toggle = () => applyCommand(s, { type: 'switch', switchId: last.id });
  const drive = () =>
    applyCommand(s, { type: 'driveTo', consistId: c.id, ...goal });
  return { s, c, goal, last, toggle, drive };
}

for (const route of routes) {
  const name = route.join(' · ');
  it(
    name + ' erreicht das Ziel bei passenden Weichen ohne Zwischenhalt',
    () => {
      const { s, c, goal, last, drive } = setup(route);
      drive();
      expect(c.journey, s.events.at(-1)?.message).toMatchObject(goal);
      expect(c.path.at(-1)?.edgeId, c.status).toBe(goal.edgeId);
      expect(switchLockReason(s, last.id)).toBeTruthy();
      for (let i = 0; i < 4000 && c.journey; i++) tick(s);
      expect(c.journey, c.status).toBeUndefined();
      const tip = locate(s.network, c.path, c.head);
      expect(tip.edgeId).toBe(goal.edgeId);
      expect(tip.distance).toBeCloseTo(goal.distance);
    },
  );

  it(
    name +
      ' wartet vor der letzten falschen Weiche und fährt nach dem Stellen weiter',
    () => {
      const { s, c, goal, last, toggle, drive } = setup(route);
      toggle();
      const start = c.head;
      drive();
      expect(c.journey, s.events.at(-1)?.message).toMatchObject(goal);
      expect(c.target, c.status).toBeGreaterThan(start);
      expect(c.path.at(-1)?.edgeId).not.toBe(goal.edgeId);
      for (let i = 0; i < 4000 && c.target !== null; i++) tick(s);
      expect(c.speed).toBe(0);
      expect(c.journey).toMatchObject(goal);
      expect(switchLockReason(s, last.id)).toBeFalsy();
      toggle();
      for (let i = 0; i < 4000 && c.journey; i++) tick(s);
      expect(c.journey, c.status).toBeUndefined();
      const tip = locate(s.network, c.path, c.head);
      expect(tip.edgeId).toBe(goal.edgeId);
      expect(tip.distance).toBeCloseTo(goal.distance);
    },
  );
}

it('verlängert in Lindenau die Anfahrt von W3 bis vor W4 während der Fahrt', () => {
  const { s, c, goal, toggle, drive } = setup(['lindenau', 'lead', 'L5']);
  const first = () => applyCommand(s, { type: 'switch', switchId: 'W3' });
  toggle();
  first();
  drive();
  expect(c.path.at(-1)?.edgeId).toBe('lead');
  for (let i = 0; i < 50; i++) tick(s);
  expect(c.speed).toBeGreaterThan(0);
  first();
  tick(s);
  expect(c.path.at(-1)?.edgeId).toBe('ladder');
  expect(c.journey).toMatchObject(goal);
  toggle();
  tick(s);
  expect(c.path.at(-1)?.edgeId).toBe(goal.edgeId);
});

it('nähert sich W19 auch vom Schnittholzgleis aus bis vor den Freimeldebereich', () => {
  const { s, c, toggle } = setup(['falkenried', 'sawLead', 'saw']);
  c.path = [{ edgeId: 'saw', direction: -1 }];
  c.head = 30;
  toggle();
  const goal = { edgeId: 'sawLead', distance: 130 };
  applyCommand(s, { type: 'driveTo', consistId: c.id, ...goal });
  const clearance = s.network.turnouts.find((t) => t.switchId === 'W19')!
    .clearance.saw;
  expect(c.target).toBeCloseTo(
    s.network.edges.saw.geometry.length - clearance - 10,
  );
  for (let i = 0; i < 4000 && c.target !== null; i++) tick(s);
  expect(c.journey).toMatchObject(goal);
  expect(switchLockReason(s, 'W19')).toBeFalsy();
  toggle();
  for (let i = 0; i < 4000 && c.journey; i++) tick(s);
  expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(goal.distance);
  expect(c.journey).toBeUndefined();
});
