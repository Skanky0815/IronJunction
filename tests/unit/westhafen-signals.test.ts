import { expect, it } from 'vitest';
import { underpasses } from '../../src/simulation/underpasses';
import { gapPattern } from '../../src/ui/interlocking/plan/gaps';
import { startStation } from '../../src/simulation/district';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { doubleSignals, routeHp } from '../../src/simulation/signal-hp';

const network = startStation('westhafen', false).network;
const signal = (id: string) => network.signals.find((s) => s.id === id)!;

function aspects(box: string, id: string) {
  const routes = routeCatalog(network, box).filter((r) =>
    [r.signalId, r.partnerSignalId].includes(id),
  );
  return Object.fromEntries(
    routes.map((r) => [r.edgeId, routeHp(network, signal(id), r.points)]),
  );
}

it('zeigt Hp 2 nur auf Fahrwegen über einen Weichenbogen', () => {
  expect(aspects('Wo', 'P2')).toEqual({ p2o4: 1, p5: 2 });
  expect(aspects('Wo', 'P3')).toEqual({ p2o4: 2, p5: 2 });
  expect(aspects('Wo', 'P4')).toEqual({ p2o4: 2, p5: 2 });
  expect(aspects('Gw', 'R')).toEqual({ gx: 2 });
  expect(aspects('Aw', 'D1')).toEqual({ p1w: 2 });
  expect(aspects('Aw', 'D2')).toEqual({ p1w: 1 });
});

it.each([
  ['Gw', 'SpG5w', 'Rn', 'gx', 1],
  ['Gw', 'SpG6w', 'Rn', 'gx', 2],
  ['Go', 'SpG1o', 'S', 'ga', 1],
  ['Go', 'SpG1o', 'S', 'gu', 2],
  ['Go', 'SpG2o', 'S', 'ga', 2],
  ['Go', 'SpG5o', 'Sn', 'gu', 1],
  ['Go', 'SpG6o', 'Sn', 'gu', 2],
])('zeigt in %s ab %s an %s nach %s Hp %i', (box, from, main, edge, hp) => {
  const route = routeCatalog(network, box).find(
    (r) => r.signalId === from && r.edgeId === edge,
  )!;
  expect(route.partnerSignalId).toBe(main);
  expect(routeHp(network, signal(main), route.points)).toBe(hp);
});

it.each([
  ['D4', 'Vk'],
  ['D5', 'Vh'],
  ['D3', 'Vl'],
])('stellt %s in Fahrtrichtung vor %s', (cover, distant) => {
  const a = signal(cover).position;
  const b = signal(distant).position;
  expect(b.edgeId).toBe(a.edgeId);
  expect(b.distance).toBeGreaterThan(a.distance);
});

it.each([
  ['Aw', ['A']],
  ['Ao', ['B', 'C']],
  ['Ww', ['E']],
  ['Wo', ['J', 'K', 'P2']],
  ['Gw', ['F', 'Rn']],
  ['Go', ['G', 'H', 'S', 'Sn']],
])(
  'gibt in %s nur Signalen mit beiden Bildern einen Doppelhebel',
  (box, ids) => {
    const paired = doubleSignals(network, routeCatalog(network, box));
    expect([...paired].sort()).toEqual(ids);
  },
);

it('ordnet jeder Rangierhalttafel im Weichenbereich ihr Ausziehsignal zu', () => {
  const limits = network.stopMarkers.filter((m) => m.pullOutSignal);
  expect(limits.length).toBe(8);
  for (const m of limits) {
    const s = signal(m.pullOutSignal!);
    expect(s.shuntOnly || s.kind === 'ground', m.id).toBe(true);
    expect(s.position.direction, m.id).toBe(-m.position.direction);
  }
});

it('deckt den Ostkopf mit eigenen Einfahrsignalen', () => {
  const ends = routeCatalog(network, 'Ao')
    .filter((r) => r.signalId === 'B' || r.signalId === 'C')
    .map((r) => r.endSignalId);
  expect([...new Set(ends)].sort()).toEqual(['G', 'H', 'J', 'K', 'L']);
  const targets = routeCatalog(network, 'Wo')
    .filter((r) => r.signalId === 'L')
    .map((r) => r.edgeId);
  expect(targets.sort()).toEqual(['p1', 'p2', 'p3', 'p4']);
});

it('erkennt die Unterführungen aus den Gleishöhen', () => {
  const pairs = underpasses(network).map((u) => `${u.under}<${u.over}`);
  expect(pairs.sort()).toEqual(['gx<p1wk', 'gx<p2wk', 'p5m<p1o2', 'p5m<p2o4']);
});

it('unterbricht nur die untere Linie an der Kreuzungsstelle', () => {
  const lower = {
    id: 'a',
    xy: [
      [0, 0],
      [100, 0],
    ] as [number, number][],
  };
  const upper = {
    id: 'b',
    xy: [
      [50, -40],
      [50, 40],
    ] as [number, number][],
  };
  const passes = [{ under: 'a', over: 'b' }];
  expect(gapPattern(lower, [lower, upper], passes)).toBe('39.0 22.0 9999.0');
  expect(gapPattern(upper, [lower, upper], passes)).toBeUndefined();
});

it.each([
  ['SpF', 'F'],
  ['SpG', 'G'],
  ['SpH', 'H'],
])('stellt %s 5 m vor das Einfahrsignal %s', (ground, main) => {
  const a = signal(ground).position;
  const b = signal(main).position;
  expect([a.edgeId, a.direction]).toEqual([b.edgeId, b.direction]);
  expect((b.distance - a.distance) * b.direction).toBeCloseTo(5);
});
