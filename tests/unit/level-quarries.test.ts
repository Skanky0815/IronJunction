import { expect, it, vi } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { source } from '../../src/levels/stock-displays';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';
import {
  quarryPlants,
  quarryAt,
  quarryBuilding,
} from '../../src/rendering/quarry-placement';
import { quarryWorldFrame } from '../../src/rendering/quarry-world-frame';
import { quarryStockParts } from '../../src/rendering/industry-stock';
import {
  industryFocusPoint,
  industryAt,
} from '../../src/rendering/industry-focus';
import { liftPoint } from '../../src/rendering/track-projection';
import { clickQuarry } from '../../src/rendering/world-view-quarry-pointer';
import type { WorldContext } from '../../src/rendering/world-view-types';
import {
  quarryBusy,
  findQuarrySite,
  underQuarry,
} from '../../src/simulation/quarry-site';
import {
  quarryOrders,
  startQuarryLoading,
} from '../../src/simulation/quarry-loading';
import { validateQuarry } from '../../src/persistence/save-quarry';
import { storeState } from '../../src/simulation/economy-state';

it.each(stationKeys)(
  'bindet Schütte, Halde und Betrieb an lokale Gleise in %s',
  (id) => {
    const level = levelData(id),
      { network } = startStation(id, false);
    const plants = quarryPlants(network);
    const tracks = Object.entries(level.loading)
      .filter(([, section]) => section.bounds.kind === 'chute')
      .map(([key]) => key);
    expect(plants.map((p) => p.edgeId).sort()).toEqual(tracks.sort());
    for (const site of plants) {
      expect(
        level.stockDisplays.find(
          (d) => d.model === 'gravel' && d.building === site.building,
        )?.sources[0].site,
      ).toBe(site.industry.id);
      expect(
        level.map.yards?.some(
          (y) => y.facility === 'quarry' && y.building === site.building,
        ),
      ).toBe(true);
    }
    expect(quarryStockParts(network, 4, 'missing')).toEqual([]);
  },
);

function pair(run: (s: ReturnType<typeof quarryGameSetup>) => void) {
  const s = quarryGameSetup(),
    level = levelData('falkenried');
  const { sites, map, loading, stockDisplays } = level;
  const mine = sites.find((i) => i.id === 'mine')!;
  const saw = s.network.edges.saw;
  s.network = {
    ...s.network,
    edges: {
      ...s.network.edges,
      saw: { ...saw, geometry: { ...saw.geometry, profile: [[0, 6]] } },
    },
  };
  const stores = structuredClone(
    s.economy.industries.find((i) => i.id === 'mine')!.stores,
  );
  s.economy.industries.find((i) => i.id === 'saw')!.stores = stores;
  try {
    level.sites = sites.map((i) =>
      i.id === 'saw'
        ? { ...mine, id: 'saw', siding: 'saw', name: 'Zweites Werk' }
        : i,
    );
    level.map = {
      ...map,
      objects: [
        ...map.objects,
        { kind: 'quarry', building: 'westPlant', tracks: ['saw'] },
      ],
    };
    level.loading = {
      ...loading,
      saw: {
        ...loading.mine!,
        bounds: { kind: 'chute', offset: 70, reach: 3 },
      },
    };
    level.stockDisplays = [
      ...stockDisplays,
      {
        id: 'westStock',
        building: 'westPlant',
        model: 'gravel',
        sources: [source('saw', 'Schotter')],
      },
    ];
    run(s);
  } finally {
    Object.assign(level, { sites, map, loading, stockDisplays });
  }
}

it('trifft das zweite erhöhte Werk und bezieht den Bestand vom zugehörigen Betrieb', () =>
  pair((s) => {
    const n = s.network,
      site = quarryBuilding(n, 'westPlant')!;
    expect(site.distance).toBeCloseTo(n.edges.saw.geometry.length - 70);
    expect(site.z).toBe(6);
    expect(findQuarrySite(n)).toBeUndefined();
    expect(quarryBuilding(n)).toBeUndefined();
    const point = liftPoint(site, 6);
    expect(industryFocusPoint(n, 'saw')).toEqual(point);
    expect(industryAt(s, point)).toBe('saw');
    expect(quarryAt(n, point)).toBe(site);
    const onCommand = vi.fn();
    const ctx = {
      network: n,
      props: {
        current: {
          state: s,
          mode: 'select',
          selection: { kind: 'vehicle', id: 'lok-01' },
          onCommand,
        },
      },
    } as unknown as WorldContext;
    expect(clickQuarry(ctx, point)).toBe(true);
    expect(onCommand).toHaveBeenCalledWith({
      type: 'loadQuarry',
      track: 'saw',
      consistId: s.consists[0].id,
    });
    storeState(s, 'saw', 'Schotter')!.amount = 120;
    storeState(s, 'mine', 'Schotter')!.amount = 0;
    expect(quarryWorldFrame(s, site).stock).toBe(1);
    expect(quarryWorldFrame(s, quarryBuilding(n, 'quarryBuilding')).stock).toBe(
      0,
    );
    expect(quarryStockParts(n, 4, 'westPlant')[0].position.z).toBeCloseTo(
      quarryStockParts(n, 4, 'quarryBuilding')[0].position.z + 6,
    );
  }));

it('trennt Aufträge, Sperren und Schieber auch bei paralleler Verladung', () =>
  pair((s) => {
    const c = s.consists[0],
      orders = quarryOrders(s, c);
    const first = orders[0],
      other = orders[1];
    other.site = 'saw';
    expect(underQuarry(s, first.vehicleId, 'mine')).toBe(true);
    expect(underQuarry(s, first.vehicleId, 'saw')).toBe(false);
    expect(() => startQuarryLoading(s, c, [first.id, other.id])).toThrow(
      /dieselbe Verladeanlage/,
    );
    const second = structuredClone(c);
    startQuarryLoading(s, c, undefined, 'mine');
    expect(c.quarry!.orderIds).not.toContain(other.id);
    expect(quarryBusy(s, 'mine')).toBe(true);
    expect(quarryBusy(s, 'saw')).toBe(false);
    const locomotive = { ...s.vehicles['lok-01'], id: 'second' };
    s.vehicles.second = locomotive;
    c.vehicleIds = c.vehicleIds.filter((id) => id !== other.vehicleId);
    second.id = 'second';
    second.vehicleIds = ['second', other.vehicleId];
    second.path = [{ edgeId: 'saw', direction: 1 }];
    second.head =
      findQuarrySite(s.network, 'saw')!.distance +
      locomotive.length +
      s.vehicles[other.vehicleId].length / 2;
    s.consists.push(second);
    other.site = 'mine';
    expect(() => startQuarryLoading(s, second, undefined, 'mine')).toThrow(
      /belegt/,
    );
    other.site = 'saw';
    startQuarryLoading(s, second, undefined, 'saw');
    expect(second.quarry!.orderIds).toEqual([other.id]);
    expect(() => validateQuarry(s)).not.toThrow();
    expect(quarryBusy(s, 'saw')).toBe(true);
    second.quarry!.phase = 'open';
    second.quarry!.elapsed = 0.7;
    expect(
      quarryWorldFrame(s, quarryBuilding(s.network, 'westPlant')).gate,
    ).toBeCloseTo(0.5);
    expect(
      quarryWorldFrame(s, quarryBuilding(s.network, 'quarryBuilding')).gate,
    ).toBe(0);
    second.quarry!.phase = 'position';
    other.site = 'mine';
    expect(() => validateQuarry(s)).toThrow(/derselben Schotterverladung/);
  }));
