import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import type { RampObject } from '../../src/levels/objects';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import {
  rampPlacement,
  rampStockParts,
} from '../../src/rendering/loading-ramp';
import { RAIL_LEVEL, BED_TOP } from '../../src/rendering/track-style';

it.each(stationKeys)(
  'ordnet Rampen und Lager in %s einander eindeutig zu',
  (id) => {
    const level = levelData(id);
    const n = startStation(id, false).network;
    const ramps = level.map.objects.filter(
      (o): o is RampObject => o.kind === 'ramp',
    );
    const displays = level.stockDisplays.filter((d) => d.model === 'ramp');
    expect(ramps.map((o) => o.id).sort()).toEqual(
      displays.map((d) => d.id).sort(),
    );
    expect(new Set(ramps.map((o) => o.id)).size).toBe(ramps.length);
    for (const obj of ramps) expect(rampPlacement(n, obj)).toBeDefined();
  },
);

it('behält die Ladekante, den Holzplatz und den Bansen in Kleinwalde bei', () => {
  const level = levelData('kleinwalde');
  const s = startStation('kleinwalde', false);
  const obj = level.map.objects.find(
    (o): o is RampObject => o.kind === 'ramp',
  )!;
  const site = rampPlacement(s.network, obj)!;
  expect(site.position.x).toBeCloseTo(350);
  expect(site.position.y - site.span.front).toBeCloseTo(17.8);
  expect(site.span.length).toBeCloseTo(30);
  expect(site.span.height).toBeCloseTo(RAIL_LEVEL + 1.1);
  expect(site.yard!.length).toBeCloseTo(21);
  expect(site.coal[0].position.x).toBeCloseTo(303);
  expect(site.coal[0].position.y).toBeCloseTo(17.4);
  const d = level.stockDisplays.find((d) => d.model === 'ramp')!;
  const full = rampStockParts(s, d, [4, 4, 4, 4, 4]);
  expect(full[0].position.x).toBeCloseTo(296.2);
  expect(full[0].position.y).toBeCloseTo(23.05);
  expect(full[0].position.z).toBeCloseTo(BED_TOP);
  expect(full.some((p) => p.id === 'coal-stock')).toBe(true);
  expect(
    rampStockParts(s, d, [0, 0, 0, 0, 0]).some((p) => p.id.startsWith('logs-')),
  ).toBe(false);
});

it('trennt eine zweite erhöhte Rampe mit anderer Gleisseite und eigener Ware', () => {
  const level = levelData('kleinwalde');
  const s = startStation('kleinwalde', false);
  const { loading, map } = level;
  const second: RampObject = { kind: 'ramp', track: 'kwCoal', id: 'second' };
  const d = level.stockDisplays.find((d) => d.model === 'ramp')!;
  try {
    level.loading = {
      ...loading,
      kwCoal: { ...loading.kwCoal!, side: -1, ramp: loading.kwRamp!.ramp },
    };
    level.map = { ...map, objects: [...map.objects, second] };
    const edge = s.network.edges.kwCoal;
    edge.geometry = { ...edge.geometry, profile: [[0, 6]] };
    const display = {
      ...d,
      id: second.id,
      sources: d.sources.filter((source) => source.slot === 'grain'),
    };
    const parts = rampStockParts(s, display, [4]);
    expect(parts).toHaveLength(1);
    expect(parts[0].position.x).toBeCloseTo(302, 8);
    expect(parts[0].position.y).toBeCloseTo(8.2, 8);
    expect(parts[0].position.z).toBe(6);
    expect(parts[0].angle).toBeCloseTo(0);
    expect(parts[0].shapes.length).toBeGreaterThan(0);
    expect(rampStockParts(s, display, [0])[0].shapes).toEqual([]);
    expect(rampStockParts(s, { ...display, id: 'missing' }, [4])).toEqual([]);
    expect(
      rampStockParts(s, d, [0, 0, 0, 0, 0]).find((p) => p.id === 'ramp-stock')!
        .position.z,
    ).toBe(0);
  } finally {
    level.loading = loading;
    level.map = map;
  }
});
