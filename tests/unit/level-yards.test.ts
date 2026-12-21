import { it, expect } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { mapYards } from '../../src/rendering/terrain/map-yards';
import {
  yardPlateaus,
  plateauHeight,
  YARD_TOP,
} from '../../src/rendering/terrain/yard-plateaus';
import { engineShedSite } from '../../src/rendering/depot-sites';
import { objectSite, levelObjects } from '../../src/rendering/object-placement';
import { hasQuarry } from '../../src/rendering/world-view-facilities';
import { goodsShedStockParts } from '../../src/rendering/industry-stock';
import { sawmillSupplies } from '../../src/rendering/sawmill-stock';
import { networkSubset } from '../../src/test-levels/kit-subset';
import type { Network } from '../../src/shared/types';

it('ermittelt die Höfe und die Bekohlung für jedes Stationslevel getrennt', () => {
  const f = startStation('falkenried', false).network;
  const k = startStation('kleinwalde', false).network;
  const w = startStation('westhafen', false).network;
  expect([f, k, w].map((n) => yardPlateaus(n).length)).toEqual([3, 0, 0]);
  expect(mapYards(f).paths).toHaveLength(2);
  expect(mapYards(k).paths).toEqual([]);
  expect(mapYards(w).areas.some((a) => a.kind === 'coal')).toBe(true);
  expect([f, k, w].map(hasQuarry)).toEqual([true, false, false]);
  expect(levelObjects(w).find((o) => o.kind === 'roundhouse')).toMatchObject({
    apron: expect.arrayContaining([
      { x: -49, y: -32 },
      { x: -61, y: 54 },
      { x: 202, y: 5 },
    ]),
  });
});
it('erbt trotz gleicher Gleisnamen keine Gebäude, Betriebsflächen oder Vorräte', () => {
  const source = startStation('falkenried', false).network;
  const blank = { ...source, stations: [] };
  expect(engineShedSite(blank)).toBeNull();
  expect(objectSite(blank, 'waterTower')).toBeUndefined();
  expect(hasQuarry(blank)).toBe(false);
  expect(yardPlateaus(blank)).toEqual([]);
  expect(sawmillSupplies(3, blank)).toEqual([]);
  expect(goodsShedStockParts(3, blank)).toEqual([]);
});
it('übernimmt für Testausschnitte gezielt Gebäude ihrer Gleise', () => {
  const f = startStation('falkenried', false).network;
  const saw = networkSubset(f, ['saw', 'sawLogs']);
  expect(levelObjects(saw).map((o) => o.kind)).toEqual(['sawmill']);
  expect(yardPlateaus(saw)).toHaveLength(1);
  expect(sawmillSupplies(3, saw)).toHaveLength(3);
  expect(goodsShedStockParts(3, saw)).toEqual([]);
  expect(engineShedSite(networkSubset(f, ['shed', 'standby']))).toEqual(
    engineShedSite(f),
  );
  expect(goodsShedStockParts(2, networkSubset(f, ['goodsShed']))).toHaveLength(
    1,
  );
});
it('platziert ein gedrehtes Sägewerk mit Vorräten und Fläche am eigenen Knoten', () => {
  const source = startStation('kleinwalde', false).network;
  const n: Network = {
    ...source,
    stations: [],
    isolatedFacilities: {
      objects: [
        {
          kind: 'sawmill',
          building: 'upperMill',
          site: {
            origin: { node: source.edges.line.to },
            x: 23,
            y: 45,
            z: 6,
            angle: Math.PI / 2,
          },
        },
      ],
      yards: [{ tracks: [], facility: 'sawmill', building: 'upperMill' }],
    },
  };
  const p = objectSite(n, 'sawmill')!;
  expect(plateauHeight(n, p)).toBe(YARD_TOP);
  expect(plateauHeight(n, { x: p.x + 15, y: p.y })).toBe(0);
  expect(plateauHeight(n, { x: p.x, y: p.y + 15 })).toBe(YARD_TOP);
  expect(sawmillSupplies(2, n)).toHaveLength(2);
  expect(levelObjects({ ...n, stations: source.stations })).toEqual(
    levelObjects(source),
  );
});
