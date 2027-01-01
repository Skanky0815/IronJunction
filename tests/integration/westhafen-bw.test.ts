import { layoutKey } from '../../src/rendering/world-layout-key';
import {
  roundhouseBays,
  roundhouseParts,
} from '../../src/rendering/roundhouse-model';
import { trackEndPoints } from '../../src/rendering/world-view-track-areas';
import { sample } from '../../src/simulation/geometry';
import { repairStands, tablePlan } from '../../src/simulation/level-depot';
import { slagPitSpans } from '../../src/simulation/slag-pit';
import { smokeboxSpans } from '../../src/simulation/service-spans';
import { stationTrackSpans } from '../../src/simulation/operating-track-spans';
import { trackBedPlan } from '../../src/rendering/tracks/track-bed-model';
import { ROAD_PORTAL } from '../../src/levels/westhafen/landmarks';
import { it, expect } from 'vitest';
import { westhafen } from '../../src/simulation/westhafen';
import {
  turnTable,
  tickTable,
  tableCenter,
} from '../../src/simulation/turntable';
import { validateTable } from '../../src/persistence/save-district';
import { transitions, vehiclePoses } from '../../src/simulation/track';
import { railPoint, nearestRail } from '../../src/rendering/track-projection';
import { setViewAngle, transform } from '../../src/rendering/modular/assembly';

it('verriegelt fünf Stände und das Freigleis und sperrt die Zufahrt beim Drehen', () => {
  const s = westhafen();
  const n = s.network;
  expect(
    n.crossings.filter((c) =>
      c.members.some((m) =>
        [
          'coal',
          'bwz',
          'shed',
          'table',
          'bwMid',
          'bwBypass',
          'stall6',
        ].includes(m.edgeId),
      ),
    ),
  ).toEqual([]);
  const c = s.consists.find((c) => c.id === 'hafenlok')!;
  c.path = [{ edgeId: 'table', direction: 1 }];
  c.head = 25;
  expect(() => turnTable(s, { stall: 2 })).toThrow();
  expect(() => turnTable(s, { reverse: true })).toThrow(/vollständig/);
  c.head = 19;
  const layout = layoutKey(n);
  for (const stall of [1, 2, 3, 4, 5, 6]) {
    turnTable(s, { stall });
    tickTable(s, 0.05);
    expect(layoutKey(n)).toEqual(layout);
    expect(transitions(n, c.path[0])).toEqual([]);
    expect(transitions(n, { edgeId: 'bwBypass', direction: 1 })).toEqual([]);
    expect(transitions(n, { edgeId: 'shed', direction: 1 })).toEqual([]);
    expect(() => turnTable(s, { stall: 1 })).toThrow();
    for (let i = 0; i < 620; i++) tickTable(s, 0.05);
    expect(transitions(n, c.path[0])).toEqual([
      { edgeId: 'stall' + stall, direction: 1 },
    ]);
    expect(transitions(n, { edgeId: 'bwBypass', direction: 1 })).toEqual(
      stall === 2 ? [{ edgeId: 'table', direction: 1 }] : [],
    );
    if (stall === 2) {
      const end = n.edges.bwBypass.geometry;
      const a = sample(end, end.length),
        b = sample(n.edges.table.geometry, 0);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.001);
      expect(a.angle).toBeCloseTo(b.angle, 5);
    }
    expect(transitions(n, { edgeId: 'shed', direction: 1 }).length).toBe(
      stall === 3 ? 1 : 0,
    );
  }
});

it('trifft Hochgleise und Rampen aus beiden Richtungen', () => {
  const n = westhafen().network;
  for (const a of [Math.PI / 4, (5 * Math.PI) / 4]) {
    setViewAngle(a, Math.PI / 5);
    for (const id of ['p1', 'p3', 'gx', 'gu']) {
      const g = n.edges[id].geometry;
      const d = g.length * 0.65;
      const hit = nearestRail(g, railPoint(g, d));
      expect(hit.distance).toBeCloseTo(d, 1);
    }
  }
});

it('trennt Reinigung und Werkstatt und hält alle drei Bw-Wege offen', () => {
  const n = westhafen().network;
  expect(repairStands(n).map((s) => s.edgeId)).toEqual([
    'stall1',
    'stall2',
    'stall3',
    'stall4',
    'stall5',
  ]);
  const [pit] = slagPitSpans(n),
    [place] = smokeboxSpans(n);
  expect(pit.edgeId).toBe('stall6');
  expect(pit.low).toBeCloseTo(8, 6);
  expect(pit.high).toBeCloseTo(24, 6);
  expect(place.edgeId).toBe('stall6');
  expect(place.low).toBeCloseTo(28, 6);
  expect(place.high).toBeCloseTo(56, 6);
  expect(place.distance).toBeCloseTo(54, 6);
  const paths = (edgeId: string) =>
    transitions(n, { edgeId, direction: 1 }, 'all')
      .map((x) => x.edgeId)
      .sort();
  expect(paths('bwz')).toEqual(['bwMid', 'coal']);
  expect(paths('bwMid')).toEqual(['bwBypass', 'shed']);
  expect(n.edges.coal.from).toBe(n.edges.bwz.to);
  expect(n.edges.coal2).toBeUndefined();
  expect(paths('coal')).toEqual([]);
  const outbound = sample(n.edges.coal.geometry, 30);
  expect(Math.abs(outbound.angle)).toBeCloseTo(Math.PI - Math.atan(1 / 9), 5);
});
it('begrenzt Sand an der Straße und Bahnsteigmarkierungen an beiden H-Tafeln', () => {
  const n = westhafen().network;
  const beds = trackBedPlan(n);
  for (const id of ['p1o2', 'p2o2']) {
    const g = n.edges[id].geometry;
    const sand = beds.find(
      (b) => b.geometry === g && b.kind === 'sand' && b.alpha === 1,
    )!;
    expect(sand.low).toBe(0);
    expect(sample(g, sand.high).x).toBeCloseTo(ROAD_PORTAL.x, 2);
  }
  for (const edgeId of ['p1', 'p2', 'p3', 'p4']) {
    const bounds = n.stopMarkers
      .filter((m) => m.platform && m.board && m.position.edgeId === edgeId)
      .map((m) => m.position.distance)
      .sort((a, b) => a - b);
    expect(bounds).toHaveLength(2);
    expect(stationTrackSpans(n)).toContainEqual({
      edgeId,
      low: bounds[0],
      high: bounds[1],
    });
  }
});

it('richtet die fünf Tore am Gleis aus und hält Bühne und Reinigungsplatz frei', () => {
  const n = westhafen().network,
    plan = tablePlan(n),
    center = tableCenter(n);
  const bays = roundhouseBays(plan);
  expect(bays.map((b) => b.stall)).toEqual([1, 2, 3, 4, 5]);
  bays.forEach(({ track }, i) => {
    const [root] = roundhouseParts(plan, i);
    const gate = transform(root.anchors!.gate, root.position, root.angle);
    const at = sample(n.edges[track].geometry, 14.5);
    expect(gate.x + center.x).toBeCloseTo(at.x, 5);
    expect(gate.y + center.y).toBeCloseTo(at.y, 5);
  });
  const markers = n.stopMarkers.filter((m) => m.position.edgeId === 'stall6');
  expect(markers.map((m) => m.id)).toEqual(['H-Bw6']);
  const ends = trackEndPoints(n);
  for (const id of ['end6', plan.entryNode, ...plan.bays.map((b) => b.node)])
    expect(ends).not.toContainEqual(expect.objectContaining(n.nodes[id].point));
});

it.each([1, -1] as const)(
  'wendet die Hafenlok mit Fahrtrichtung %i und vertauscht beide Anschlüsse',
  (direction) => {
    const s = westhafen();
    const c = s.consists.find((c) => c.id === 'hafenlok')!;
    c.path = [{ edgeId: 'table', direction }];
    c.head = 19;
    const pose = () => vehiclePoses(s).find((p) => p.consistId === c.id)!;
    const before = pose();
    const center = tableCenter(s.network);
    turnTable(s, { reverse: true });
    tickTable(s, 30);
    expect(transitions(s.network, c.path[0])).toEqual([]);
    expect(() => turnTable(s, { reverse: true })).toThrow(/dreht noch/);
    const loaded = westhafen();
    validateTable(s, loaded);
    expect(loaded.network.edges.table.from).toBe('rotorA');
    tickTable(s, 31);
    expect(s.turntable!.angle).toBe(Math.PI);
    expect(Math.cos(pose().angle - before.angle)).toBeCloseTo(-1);
    expect(before.x + pose().x).toBeCloseTo(2 * center.x);
    expect(before.y + pose().y).toBeCloseTo(2 * center.y);
    validateTable(s, loaded);
    expect(
      transitions(loaded.network, { edgeId: 'shed', direction: 1 }),
    ).toEqual([{ edgeId: 'table', direction: -1 }]);
    expect(transitions(s.network, { edgeId: 'table', direction: -1 })).toEqual([
      { edgeId: 'stall3', direction: 1 },
    ]);
    turnTable(s, { stall: 2 });
    tickTable(s, 6);
    expect(
      transitions(s.network, { edgeId: 'bwBypass', direction: 1 }),
    ).toEqual([{ edgeId: 'table', direction: -1 }]);
    turnTable(s, { reverse: true });
    tickTable(s, 61);
    expect(
      transitions(s.network, { edgeId: 'bwBypass', direction: 1 }),
    ).toEqual([{ edgeId: 'table', direction: 1 }]);
  },
);
