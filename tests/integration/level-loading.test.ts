import { storeLevel } from '../../src/rendering/stock-levels';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { levelData } from '../../src/levels/catalog';
import { validateSave } from '../../src/persistence/save';
import { loadingSites } from '../../src/simulation/station-loading';
import {
  industry,
  siteIndustry,
  storeConfig,
} from '../../src/simulation/industries';
import {
  hasLoadingSite,
  loadingZone,
  loadingSections,
} from '../../src/simulation/loading-zones';
import { gangCapacity } from '../../src/simulation/unload-gangs';

it.each(stationKeys)(
  'ordnet in %s jeden Ladeabschnitt genau einem Betrieb zu',
  (id) => {
    const s = startStation(id),
      n = s.network;
    const sections = loadingSites(s).flatMap((site) =>
      loadingSections(site, n),
    );
    expect(sections.sort()).toEqual(Object.keys(levelData(id).loading).sort());
    for (const site of sections) {
      expect(hasLoadingSite(n, site)).toBe(true);
      expect(levelData(id).sites).toContain(siteIndustry(site, s));
      const { low, high } = loadingZone(n, site);
      expect(low).toBeGreaterThanOrEqual(0);
      expect(high).toBeGreaterThan(low);
      expect(high).toBeLessThanOrEqual(n.edges[site].geometry.length);
    }
  },
);
it('trennt gleichnamige Gleise und Bw-Daten', () => {
  const a = startStation('falkenried'),
    b = startStation('westhafen');
  expect(storeLevel(b, 'saw', 'Rundholz')).toBe(0);
  expect(hasLoadingSite(a.network, 'g4')).toBe(false);
  expect(hasLoadingSite(b.network, 'g4')).toBe(true);
  expect(loadingSections('coal', a.network)).toEqual(['coal']);
  expect(loadingSections('coal', b.network)).toEqual(['coal', 'coal2']);
  expect(loadingZone(b.network, 'k3').side).toBe(-1);
  for (const s of [a, b]) {
    const bw = levelData(s.levelId!).sites.find((i) => i.id === 'bw')!;
    expect(industry('bw', s)).toBe(bw);
    expect(storeConfig('bw', 'Kohle', s)).toBe(bw.stores[0]);
    expect(gangCapacity('bw', s)).toBe(bw.workGangs ?? bw.unloadGangs ?? 1);
  }
});
it.each(stationKeys)('prüft in %s die Bilanz jeder gelagerten Ware', (id) => {
  const s = startStation(id);
  const stores = s.economy.industries.flatMap((i) => i.stores);
  for (const c of new Set(stores.map((x) => x.commodity))) {
    const store = stores.find((x) => x.commodity === c)!;
    store.produced += 1;
    expect(() => validateSave(structuredClone(s))).toThrow(
      'Warenbilanz für ' + c,
    );
    store.produced -= 1;
  }
  expect(validateSave(structuredClone(s))).toBeDefined();
});
