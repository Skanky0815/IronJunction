import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { storeState } from '../../src/simulation/economy-state';
import { source } from '../../src/levels/stock-displays';
import { objectSite } from '../../src/rendering/object-placement';
import { visibleStocks } from '../../src/rendering/world-view-industry-stock';
import { hasShed } from '../../src/rendering/world-view-unload-workers';
import {
  sawmillStockParts,
  sawmillSupplies,
} from '../../src/rendering/sawmill-stock';
import { goodsShedStockParts } from '../../src/rendering/industry-stock';
import {
  plateauHeight,
  YARD_TOP,
} from '../../src/rendering/terrain/yard-plateaus';

it.each(stationKeys)(
  'bindet Holz und Schuppenvorräte in %s nur an eigene Gebäude',
  (id) => {
    const level = levelData(id),
      { network } = startStation(id, false);
    const keys = level.map.objects.flatMap((o) =>
      'building' in o ? [o.building] : [],
    );
    expect(new Set(keys).size).toBe(keys.length);
    for (const d of level.stockDisplays) {
      if (d.model !== 'shed' && d.model !== 'mill' && d.model !== 'supplies')
        continue;
      expect(
        objectSite(
          network,
          d.model === 'shed' ? 'goodsShed' : 'sawmill',
          d.building,
        ),
      ).toBeDefined();
    }
    expect(sawmillSupplies(4, network, 'absent')).toEqual([]);
    expect(goodsShedStockParts(4, network, 'absent')).toEqual([]);
  },
);

it('trennt zwei Sägewerke, gedrehte Vorräte, zugehörige Höfe und Gleishöhen', () => {
  const level = levelData('falkenried'),
    { map, stockDisplays } = level;
  const s = startStation('falkenried', false),
    n = s.network;
  const site = { x: 2500, y: 500, z: 6, angle: Math.PI / 2 };
  try {
    level.map = {
      ...map,
      objects: [...map.objects, { kind: 'sawmill', building: 'upper', site }],
      yards: [{ facility: 'sawmill', building: 'upper', tracks: [] }],
    };
    level.stockDisplays = [
      ...stockDisplays,
      {
        id: 'upperBoxes',
        model: 'supplies',
        building: 'upper',
        sources: [source('saw', 'Rundholz')],
      },
    ];
    const original = objectSite(n, 'sawmill', 'sawmillBuilding')!;
    expect(objectSite(n, 'sawmill')).toBeUndefined();
    expect(plateauHeight(n, site)).toBe(YARD_TOP);
    expect(plateauHeight(n, original)).toBe(0);
    storeState(s, 'saw', 'Rundholz')!.amount = 100;
    storeState(s, 'saw', 'Stückgut')!.amount = 0;
    const visible = visibleStocks(s, {
      sawmillBuilding: 'complete',
      upper: 'complete',
    });
    expect(visible.find((d) => d.id === 'sawmillSupplies')!.parts()).toEqual(
      [],
    );
    const p = visible.find((d) => d.id === 'upperBoxes')!.parts()[0];
    const q = sawmillSupplies(4, n, 'sawmillBuilding')[0];
    expect(p.position.x).toBeCloseTo(site.x - (q.position.y - original.y));
    expect(p.position.y).toBeCloseTo(site.y + q.position.x - original.x);
    expect(p.position.z).toBeCloseTo(q.position.z + 6);
    const track = n.edges.sawLogs;
    n.edges.sawLogs = {
      ...track,
      geometry: { ...track.geometry, profile: [[0, 3]] },
    };
    const logs = sawmillStockParts(
      n,
      { logs: 4, boards: 0 },
      'sawLogs',
      'upper',
    ).filter((p) => p.id.startsWith('sawmill:log-yard:'));
    expect(logs.length).toBeGreaterThan(0);
    expect(logs.every((p) => p.position.z === 3)).toBe(true);
  } finally {
    level.map = map;
    level.stockDisplays = stockDisplays;
  }
});

it('bezieht Sichtbarkeit, Rampe und Ladung auf den zugehörigen Schuppen', () => {
  const level = levelData('falkenried'),
    { map, stockDisplays } = level;
  const s = startStation('falkenried', false);
  try {
    level.map = {
      ...map,
      objects: [
        ...map.objects,
        {
          kind: 'goodsShed',
          building: 'east',
          site: { x: 1200, y: 80, z: 5 },
          tracks: ['saw'],
        },
      ],
    };
    level.stockDisplays = [
      ...stockDisplays,
      {
        id: 'eastGoods',
        model: 'shed',
        building: 'east',
        sources: [source('saw', 'Rundholz')],
      },
    ];
    storeState(s, 'saw', 'Rundholz')!.amount = 90;
    const visible = { east: 'complete' };
    expect(hasShed(s, 'saw', visible)).toBe(true);
    expect(hasShed(s, 'goodsShed', visible)).toBe(false);
    expect(visibleStocks(s, visible).map((d) => d.id)).toEqual([
      'falkenried',
      'eastGoods',
    ]);
    const stock = visibleStocks(s, visible)[1].parts()[0];
    const other = goodsShedStockParts(4, s.network, 'goodsShedBuilding')[0];
    expect(stock.position.z).toBeCloseTo(other.position.z + 5);
    expect(goodsShedStockParts(4, s.network)).toEqual([]);
  } finally {
    level.map = map;
    level.stockDisplays = stockDisplays;
  }
});
