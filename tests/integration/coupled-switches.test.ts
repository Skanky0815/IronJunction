import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { startStation } from '../../src/simulation/district';
import { switchLockReason } from '../../src/simulation/signalling';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { coupledSwitch } from '../../src/shared/coupled-switches';
import { switchNumber } from '../../src/shared/switch-labels';

it.each([
  ['falkenried', 'ekwEast', 'ekwSouth'],
  ['falkenried', 'goodsJunction', 'g4East'],
  ['westhafen', 'ekRS', 'ekRE'],
  ['westhafen', 'gf', 'gwn'],
  ['westhafen', 'gfw', 'gws'],
  ['westhafen', 'gf2', 'gen'],
  ['westhafen', 'gfe', 'ges'],
  ['westhafen', 'x1a', 'x1b'],
  ['westhafen', 'x2a', 'x2b'],
  ['westhafen', 'x4a', 'x4b'],
  ['westhafen', 'w2', 'w3'],
] as const)('stellt in %s %s und %s mit einem Hebel', (key, first, second) => {
  const s = startStation(key, false);
  s.interlockingMode = 'manual';
  s.consists = [];
  const at = (node: string) =>
    s.network.switches.find((sw) => sw.nodeId === node)!;
  const [a, b] = [at(first), at(second)];
  expect(coupledSwitch(s.network, a.id)?.id).toBe(b.id);
  expect(switchNumber(s.network, a.id)).toBe(switchNumber(s.network, b.id));
  const straight = [a.active, b.active];
  applyCommand(s, { type: 'switch', switchId: b.id });
  expect([at(first).active, at(second).active]).toEqual([
    a.branches[1],
    a.branches[1],
  ]);
  applyCommand(s, { type: 'switch', switchId: a.id });
  expect([at(first).active, at(second).active]).toEqual(straight);
});

it('lässt Weichen getrennt, zwischen denen ein Zug stehen kann', () => {
  const separate = [
    ['falkenried', ['b', 'c', 'platformWest', 'platformEast']],
    ['westhafen', ['ju', 'branchToe', 'branchDescent', 'branchMerge', 'w1']],
  ] as const;
  for (const [key, nodes] of separate) {
    const { network } = startStation(key, false);
    for (const node of nodes) {
      const sw = network.switches.find((x) => x.nodeId === node)!;
      expect(coupledSwitch(network, sw.id), node).toBeUndefined();
    }
  }
});

it('verschließt den gemeinsamen Hebel, wenn nur ein Zungenpaar gebraucht wird', () => {
  const s = startStation('falkenried', false);
  s.interlockingMode = 'manual';
  s.consists = [];
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  const route = s.preparedRoutes[0].reservation;
  const locked = [...route.switches, ...route.flankSwitches].map(
    (l) => l.switchId,
  );
  expect(locked).toContain('W15');
  expect(locked).not.toContain('W17');
  expect(switchLockReason(s, 'W17')).toBe(switchLockReason(s, 'W15'));
  expect(switchLockReason(s, 'W17')).toBeTruthy();
});

it.each(['F', 'R', 'S', 'G', 'H'])(
  'legt Fahrstraßen von %s über den Hosenträger fest und hält die andere Diagonale gerade',
  (signalId) => {
    const base = startStation('westhafen', false);
    base.interlockingMode = 'manual';
    base.consists = [];
    const diagonals = ['wToNorth', 'wToSouth', 'eToNorth', 'eToSouth'];
    const routes = ['Gw', 'Go']
      .flatMap((box) => routeCatalog(base.network, box))
      .filter((r) => [r.signalId, r.partnerSignalId].includes(signalId))
      .filter((r) => r.points.some((p) => diagonals.includes(p.branch)))
      .filter((r) => r.edgeId !== 'p5e');
    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      const s = structuredClone(base);
      const find = (id: string) => s.network.switches.find((w) => w.id === id)!;
      for (const p of route.points)
        if (find(p.switchId).active !== p.branch)
          applyCommand(s, { type: 'switch', switchId: p.switchId });
      applyCommand(s, { type: 'lockDetectedRoute', signalId: route.signalId });
      expect(s.preparedRoutes, route.edgeId).toHaveLength(1);
      const { flankSwitches } = s.preparedRoutes[0].reservation;
      for (const lock of flankSwitches)
        expect(diagonals).not.toContain(lock.branch);
    }
  },
);
