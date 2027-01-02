import { describe, it, expect } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { levelData } from '../../src/levels/catalog';
import { catalogueKeys } from '../../src/levels/objects';
import { LAB_CATALOGUE } from '../../src/review/asset-lab-catalogue';
import {
  resolveLocation,
  objectSite,
} from '../../src/rendering/object-placement';
import { nearest } from '../../src/simulation/geometry';
import { structureParts } from '../../src/rendering/structure-models';
import {
  placeAssembly,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placedWaterTowerParts } from '../../src/rendering/water-tower-model';
import { engineShedSite } from '../../src/rendering/depot-sites';
import { goodsShedStockParts } from '../../src/rendering/industry-stock';
import { sawmillSupplies } from '../../src/rendering/sawmill-stock';
import { northQuayPoint } from '../../src/rendering/westhafen-sites';

describe('Gebäude und Anlagen im Level und im Testgleis', () => {
  it.each(stationKeys)(
    '%s verwendet bekannte Modelle mit gültigen Standorten',
    (id) => {
      const n = startStation(id, false).network;
      const plan = levelData(id).map.objects;
      expect(plan.length).toBeGreaterThan(0);
      for (const obj of plan) {
        const keys = catalogueKeys(obj);
        for (const key of keys)
          expect(LAB_CATALOGUE[key]?.object, key).toBeDefined();
        if (!('site' in obj)) continue;
        const { z, ...site } = obj.site;
        if (z !== undefined && z !== 'apron')
          expect(Number.isFinite(z)).toBe(true);
        const p = resolveLocation(n, site);
        expect(p, keys.join()).toBeDefined();
        expect([p!.x, p!.y, p!.angle].every(Number.isFinite)).toBe(true);
      }
    },
  );
  it.each(stationKeys)(
    'ordnet Empfangsgebäude und Bw dem Level %s zu',
    (id) => {
      const network = startStation(id, false).network;
      for (const kind of ['station', 'engineShed', 'waterTower'] as const) {
        const object = levelData(id).map.objects.find((o) => o.kind === kind);
        const expected =
          object && 'site' in object
            ? resolveLocation(network, {
                ...object.site,
                z: object.site.z === 'apron' ? undefined : object.site.z,
              })
            : undefined;
        expect(objectSite(network, kind)).toEqual(expected);
        if (kind === 'engineShed')
          expect(engineShedSite(network)?.x).toEqual(expected?.x);
      }
    },
  );
  it('bewahrt die Standorte der ursprünglichen Stationen', () => {
    const networks = (['falkenried', 'kleinwalde', 'westhafen'] as const).map(
      (id) => startStation(id, false).network,
    );
    expect(networks.map((n) => objectSite(n, 'station')?.x)).toEqual([
      569,
      270,
      undefined,
    ]);
    expect(networks.map((n) => engineShedSite(n)?.x)).toEqual([
      72.5,
      undefined,
      undefined,
    ]);
    expect(networks.map((n) => objectSite(n, 'waterTower')?.y)).toEqual([
      395.5,
      undefined,
      100,
    ]);
    expect(
      levelData('westhafen').map.objects.filter((o) => o.kind === 'roundhouse'),
    ).toHaveLength(1);
  });
  it('hält im Bw Westhafen Gleise und Durchgänge am Drehscheibenhof frei', () => {
    const n = startStation('westhafen', false).network;
    const tower = objectSite(n, 'waterTower')!;
    const envelope = (parts: ReturnType<typeof placeAssembly>, angle = 0) => {
      const points = assemblyFaces(parts).flatMap((f) => f.points);
      return {
        radius: Math.max(...points.map((p) => Math.hypot(p.x, p.y))),
        halfWidth: Math.max(
          ...points.map((p) => Math.abs(transform(p, point(), angle).x)),
        ),
      };
    };
    const house = (variant: 'depotOffice' | 'depotAnnex') => {
      const building = levelData('westhafen').map.objects.find(
        (o) => o.kind === 'structure' && o.variant === variant,
      );
      if (!building || building.kind !== 'structure') throw Error(variant);
      const center = resolveLocation(n, { ...building.site, z: 0 })!;
      const parts = structureParts(building);
      const dimensions = envelope(
        placeAssembly({ id: variant, parts }, {}),
        center.angle,
      );
      return { center, ...dimensions };
    };
    const office = house('depotOffice'),
      annex = house('depotAnnex');
    const { radius: towerRadius } = envelope(placedWaterTowerParts('complete'));
    expect(office.center.angle).toBe(Math.PI);
    expect(Math.sin(annex.center.angle)).toBeLessThan(0);
    expect(Math.cos(annex.center.angle)).toBeLessThan(0);
    expect(annex.center.y).toBeGreaterThan(office.center.y);
    expect(
      office.center.x - annex.center.x - office.halfWidth - annex.halfWidth,
    ).toBeGreaterThan(2);
    expect(
      tower.x - office.center.x - office.halfWidth - towerRadius,
    ).toBeGreaterThan(2);
    for (const { center, radius } of [
      office,
      annex,
      { center: tower, radius: towerRadius },
    ]) {
      const closest = Math.min(
        ...Object.values(n.edges).map(
          (e) => nearest(e.geometry, center).separation,
        ),
      );
      expect(closest - radius).toBeGreaterThan(3);
    }
  });
  it('setzt die Waschanlage ans Gleisende und die Mühle an den Nordkai', () => {
    const n = startStation('westhafen', false).network;
    const find = (variant: string) => {
      const o = levelData('westhafen').map.objects.find(
        (o) => o.kind === 'structure' && o.variant === variant,
      );
      if (o?.kind !== 'structure') throw Error(variant);
      const { z, ...site } = o.site;
      return { ...resolveLocation(n, site), z };
    };
    expect(find('washing')).toMatchObject({
      x: n.nodes.r2e.point.x - 36,
      y: n.nodes.r2e.point.y,
      z: 6,
    });
    expect(find('mill')).toMatchObject({
      ...northQuayPoint(n.quay!, 50, 18),
      angle: n.quay!.angle + Math.PI / 2,
      z: 0.46,
    });
    expect(find('hall')).toMatchObject({ x: 81, y: 20.5, z: 6 });
    expect(
      resolveLocation(n, { origin: { node: 'unknown' }, x: 0, y: 0 }),
    ).toBeUndefined();
  });
  it.each(['sawmill', 'goodsShed'] as const)(
    'verschiebt Vorräte mit dem Standort von %s',
    (kind) => {
      const n = startStation('falkenried', false).network;
      const obj = levelData('falkenried').map.objects.find(
        (o) => o.kind === kind,
      );
      if (!obj || !('site' in obj)) throw Error(kind);
      const first = () =>
        (kind === 'sawmill'
          ? sawmillSupplies(10, n)
          : goodsShedStockParts(10, n))[0].position;
      const before = first();
      const x = obj.site.x;
      try {
        obj.site.x += 17;
        expect(first().x).toBeCloseTo(before.x + 17);
      } finally {
        obj.site.x = x;
      }
    },
  );
});
