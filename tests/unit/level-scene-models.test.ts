import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { levelData } from '../../src/levels/catalog';
import { objectKeys } from '../../src/levels/objects';
import { source } from '../../src/levels/stock-displays';
import { scenePlan } from '../../src/rendering/scene-mode';
import { LAB_CATALOGUE } from '../../src/review/asset-lab-catalogue';
import { townRowSites } from '../../src/rendering/town-rows';
import { loaderSite } from '../../src/rendering/object-placement';
import { beltPosition } from '../../src/rendering/westhafen-grab';

it.each(stationKeys)(
  '%s verwendet für Kulissen die Modelle des Testgleises',
  (id) => {
    const n = startStation(id, false).network;
    expect(scenePlan(n, false)).toBeUndefined();
    for (const d of scenePlan(n, true)?.layout?.(n) ?? []) {
      if (d.kind === 'model')
        expect(LAB_CATALOGUE[objectKeys.structure(d.variant)].object).toEqual({
          type: 'structure',
          variant: d.variant,
        });
    }
  },
);
it('platziert Häuserzeilen mit den Schildern des jeweiligen Levels', () => {
  const rows = [{ x: 41, y: 22, index: 0, back: false }];
  const sites = townRowSites(rows, ['LADEN']);
  expect(sites).toHaveLength(6);
  expect(sites[5]).toMatchObject({ sign: 'LADEN', x: 65.2, y: 17.8 });
  expect(townRowSites(rows, []).every((s) => !s.sign)).toBe(true);
});
it('trennt Verladeanlagen nach Lager und berücksichtigt die Ausrichtung', () => {
  const n = startStation('westhafen', false).network;
  const level = levelData('westhafen');
  const { stockDisplays } = level;
  const p = { x: 4, y: 9, z: 6, angle: Math.PI / 2 };
  const site = (stockDisplay: string, variant: 'conveyor' | 'coalFrame') =>
    loaderSite(n, { kind: 'structure', variant, site: p, stockDisplay }, p);
  try {
    level.stockDisplays = [
      ...stockDisplays,
      {
        id: 'coalTwo',
        model: 'piles',
        material: 'coal',
        origin: 'world',
        sources: [source('g4', 'Kohle')],
        slots: [],
      },
    ];
    expect(site('coalTwo', 'conveyor')).toMatchObject({
      ...p,
      source: { site: 'g4' },
    });
    expect(site('coalYard', 'coalFrame')?.source.site).toBe('k2');
    expect(site('fish', 'conveyor')).toBeUndefined();
    expect(site('unknown', 'coalFrame')).toBeUndefined();
    expect(beltPosition(p, 1)).toEqual({ x: 2.65, y: 9 });
  } finally {
    level.stockDisplays = stockDisplays;
  }
});
it('nimmt Anzahl und Lage der Kräne aus dem aktiven Kulissenplan', () => {
  const n = startStation('westhafen', false).network;
  const map = levelData('westhafen').map;
  const { scenery } = map;
  const cranes = scenePlan(n, true)!.quayCranes!(n.quay!);
  expect(cranes.map((c) => c.distance)).toEqual([
    n.quay!.cranes[0],
    66,
    n.quay!.cranes[1],
    136,
    n.quay!.cranes[2],
  ]);
  try {
    map.scenery = {
      ...scenery!,
      quayCranes: () => [{ ...cranes[0], distance: 12 }],
    };
    expect(
      scenePlan(n, true)
        ?.quayCranes?.(n.quay!)
        ?.map((c) => c.distance),
    ).toEqual([12]);
    expect(scenePlan(n, false)?.quayCranes).toBeUndefined();
  } finally {
    map.scenery = scenery;
  }
});
