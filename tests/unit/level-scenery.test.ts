import { insideFill } from '../../src/rendering/tracks/track3d/track3d-station-fill';
import type { Town } from '../../src/levels/scenery';
import { urbanLamps } from '../../src/rendering/town-house-urban-blocks';
import { townSettlementSites } from '../../src/rendering/town-house-settlement';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { nearest, offsetSample } from '../../src/simulation/geometry';
import { insideOutline } from '../../src/simulation/track-height';
import { levelData } from '../../src/levels/catalog';
import { Layout, type Decoration } from '../../src/levels/scenery';
import { scenePlan } from '../../src/rendering/scene-mode';
import { mapTerrainLayout } from '../../src/rendering/terrain/map-terrain';
import { telegraphLines } from '../../src/rendering/telegraph-line';
import { settlementStreets } from '../../src/rendering/settlement-layout';

function placement(d: Decoration) {
  if (d.kind !== 'meadow') return d;
  const { height, ...area } = d.area;
  const { left, right, top, bottom } = area.bounds;
  const samples = [left, (left + right) / 2, right].flatMap((x) =>
    [top, (top + bottom) / 2, bottom].map((y) => height({ x, y })),
  );
  expect(samples.every(Number.isFinite)).toBe(true);
  return { kind: d.kind, area, samples };
}

afterEach(() => vi.unstubAllGlobals());
describe('Kulissen aus Leveldaten', () => {
  it.each(stationKeys)(
    '%s plant reproduzierbar und lässt sich abschalten',
    (id) => {
      const n = startStation(id, false).network;
      const plan = scenePlan(n)!;
      expect(plan).toBe(levelData(id).map.scenery);
      const items = plan.layout?.(n) ?? [];
      expect(items.map(placement)).toEqual(
        (plan.layout?.(n) ?? []).map(placement),
      );
      for (const d of items) {
        if ('p' in d) expect([d.p.x, d.p.y].every(Number.isFinite)).toBe(true);
        if (d.kind === 'paving') expect(d.depth * d.width).toBeGreaterThan(0);
      }
      vi.stubGlobal('window', { location: { search: '?kulisse=aus' } });
      expect(scenePlan(n)).toBeUndefined();
      expect(levelData(id).map.objects.length).toBeGreaterThan(0);
    },
  );
  it('hält Straßen, Siedlung und Wald von Falkenried zusammen', () => {
    const n = startStation('falkenried', false).network;
    const plan = scenePlan(n)!;
    const terrain = mapTerrainLayout([], n, true);
    expect(terrain.paths).toContainEqual(
      expect.objectContaining({
        width: 12,
        points: expect.arrayContaining([{ x: -30, y: 250 }]),
      }),
    );
    expect(terrain.areas).toContainEqual({
      kind: 'track',
      outline: settlementStreets(plan.settlement!)[0],
    });
    expect(plan.settlement!.trees.length).toBeGreaterThan(10);
    expect(plan.layout!(n).map((d) => d.kind)).toEqual(
      expect.arrayContaining(['farms', 'pastures', 'allotments']),
    );
    const farms = plan.layout!(n).flatMap((d) =>
      d.kind === 'farms' ? d.farms : [],
    );
    expect(farms.some(([x]) => x < -1800)).toBe(true);
    expect(farms.some(([x]) => x > 3300)).toBe(true);
    expect(telegraphLines(n)).toHaveLength(2);
    expect(
      mapTerrainLayout([], n, false).areas.filter((a) => a.kind === 'field'),
    ).toHaveLength(0);
  });
  it('platziert Kleinwaldes Höfe, Feldwege und Obstbäume ohne Stadtsiedlung', () => {
    const n = startStation('kleinwalde', false).network;
    const plan = scenePlan(n)!;
    expect(plan.settlement).toBeUndefined();
    const decorations = plan.layout!(n);
    const houses = decorations.filter((d) => d.kind === 'house');
    expect(decorations).toContainEqual(
      expect.objectContaining({ kind: 'model', variant: 'fountain' }),
    );
    const farms = decorations.find((d) => d.kind === 'farms')!;
    expect(farms.farms).toHaveLength(2);
    const church = houses.find((h) => h.variant === 'church')!;
    expect(farms.farms.every(([, y]) => y + 26 <= church.p.y)).toBe(true);
    expect(houses.filter((h) => h.variant === 'church')).toHaveLength(1);
    expect(houses.map((h) => h.variant)).toEqual(
      expect.arrayContaining([
        'church',
        'firehouse',
        'inn',
        'grocer',
        'pump',
        'pond',
      ]),
    );
    const field = plan.layout!(n).find((d) => d.kind === 'pastures')!;
    for (const [, y, , depth] of field.paddocks)
      expect(y + depth < -40 || y > 40).toBe(true);
    expect(plan.farmland!.roads).toHaveLength(6);
    const paving = decorations.filter((d) => d.kind === 'paving');
    const walk = paving.find((d) => d.p.x === 72)!;
    const square = paving.find((d) => d.p.x === walk.p.x + walk.width)!;
    expect(square.p.x + square.width).toBeGreaterThan(270);
    expect(square.p.y).toBe(walk.p.y);
    expect(
      decorations.some((d) => d.kind === 'model' && d.variant === 'kiosk'),
    ).toBe(true);
    expect(plan.woods!.orchardX).toContain(178);
    expect(n.edges[plan.woods!.track]).toBeDefined();
    expect(telegraphLines(n)).toEqual([]);
  });
  it('zieht den Westhafener Bw-Hof ans Gleis A1 und hält die Bäume von den Gleisen fern', () => {
    const n = startStation('westhafen', false).network;
    const origin = n.nodes.bwe.point;
    const depot = levelData('westhafen').map.objects.find(
      (o) => o.kind === 'roundhouse',
    );
    const outline = depot!.apron!.map((p) => ({
      x: p.x + origin.x,
      y: p.y + origin.y,
    }));
    for (let d = 0; d <= 115; d += 5) {
      const shoulder = offsetSample(n.edges.bwA1.geometry, d, 2);
      expect(insideOutline(outline, shoulder)).toBe(true);
    }
    const trees = scenePlan(n)!.layout!(n)
      .filter((d) => d.kind === 'tree')
      .filter(({ p }) => insideOutline(outline, p));
    expect(trees).toHaveLength(2);
    for (const { p } of trees) {
      const distances = Object.values(n.edges).map(
        ({ geometry }) => nearest(geometry, p).separation,
      );
      expect(Math.min(...distances)).toBeGreaterThan(6);
    }
  });
  it('schließt den Sand bis zum Ende der Kleinwalder Ladestraße und hält die südlichen Weiden frei', () => {
    const n = startStation('kleinwalde', false).network;
    for (let x = 279; x <= 368; x++)
      for (const y of [19, 22, 24]) expect(insideFill(n, { x, y })).toBe(true);
    expect(insideFill(n, { x: 329, y: 43 })).toBe(false);
    const items = scenePlan(n)!.layout!(n);
    const farms = items
      .flatMap((d) => (d.kind === 'farms' ? d.farms : []))
      .filter(([, y]) => y > 40);
    expect(farms).toHaveLength(3);
    const paddocks = items
      .flatMap((d) => (d.kind === 'pastures' ? d.paddocks : []))
      .filter(([, y]) => y > 40);
    expect(paddocks.length).toBeGreaterThanOrEqual(5);
    for (const [x, y, w, h] of paddocks)
      for (const [a, b] of farms)
        expect(
          x + w <= a - 14 || x >= a + 14 || y + h <= b + 4 || y >= b + 26,
        ).toBe(true);
  });
  it('hält die Dekoration des Kleinwalder Ladehofs aus den Ladegleisen und der östlichen Zufahrt heraus', () => {
    const n = startStation('kleinwalde', false).network;
    const items = scenePlan(n)!.layout!(n);
    const props = items
      .filter((d) => d.kind === 'model')
      .filter((d) => d.p.y > 0);
    expect(props.map((d) => d.variant)).toEqual(
      expect.arrayContaining(['boards', 'dray', 'casks']),
    );
    const pads = items.filter((d) => d.kind === 'paving');
    for (const prop of props) {
      expect(
        pads.some(
          ({ p, width, depth }) =>
            prop.p.x >= p.x &&
            prop.p.x <= p.x + width &&
            prop.p.y >= p.y &&
            prop.p.y <= p.y + depth,
        ),
      ).toBe(true);
      expect(prop.p.y).toBeGreaterThan(22);
    }
    const fences = items
      .filter((d) => d.kind === 'house')
      .filter((d) => d.variant === 'fence');
    expect(fences.some(({ p }) => p.x > 362 && p.x < 368 && p.y > 30)).toBe(
      false,
    );
  });
  it('bindet die Hafenstraße und Gehölze an den Kai', () => {
    const n = startStation('westhafen', false).network;
    const plan = scenePlan(n)!;
    const items = plan.layout!(n);
    expect(items.filter((d) => d.kind === 'tree')).toHaveLength(152);
    expect(items).toContainEqual(
      expect.objectContaining({
        kind: 'paving',
        p: { x: n.quay!.start.x + 98.5, y: 155 },
      }),
    );
    const dry = plan.layout!({ ...n, quay: undefined });
    expect(dry.filter((d) => d.kind === 'tree')).toHaveLength(2);
    expect(dry.some((d) => d.kind === 'model' && d.variant === 'street')).toBe(
      true,
    );
  });
  it('baut eine weitere Kulisse ohne ererbte Platzierungen', () => {
    const n = startStation('falkenried', false).network;
    const empty = { ...n, stations: [] };
    expect(scenePlan(empty)).toBeUndefined();
    expect(telegraphLines(empty)).toEqual([]);
    const plan = new Layout(empty);
    plan.pave({ x: 1, y: 2 }, 3, 4, 0.02);
    plan.house('farm', { x: 8, y: 5 }, 0);
    plan.plant({ x: 3, y: 9 }, 0, 0, 1);
    expect(plan.items.map((d) => d.kind)).toEqual(['paving', 'house', 'tree']);
  });
});

it('übernimmt für eine weitere Stadt nur eigene Häuser und Laternen', () => {
  const town: Town = {
    blocks: [],
    rows: [{ x: 700, y: 30, dx: 12, count: 2, angle: 0 }],
    buildings: [],
    lamps: [{ x: 713, y: 25 }],
    replace: [],
  };
  expect(townSettlementSites(town).map(({ x, y }) => [x, y])).toEqual([
    [700, 30],
    [712, 30],
  ]);
  expect(urbanLamps(town)).toEqual(town.lamps);
});
