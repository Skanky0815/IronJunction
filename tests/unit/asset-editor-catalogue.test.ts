import { privateWagon } from '../../src/shared/private-wagons';
import { describe, expect, it } from 'vitest';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { beerClass, esslingenClass } from '../../src/simulation/beer-class';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import {
  finishedLocomotive,
  finishedWagon,
} from '../../src/simulation/finished-vehicles';
import { editorCatalogue } from '../../src/review/asset-editor/editor-catalogue';
import {
  assetFamily,
  assetParams,
  owningFamilies,
} from '../../src/review/asset-editor/editor-family';
import { overridable } from '../../src/review/asset-editor/editor-build';
import { familyOf } from '../../src/rendering/param-files';
import { withPartOverrides } from '../../src/rendering/part-overrides';

const vehicles = editorCatalogue().filter(
  (a) => a.category === 'wagen' || a.category === 'loks',
);
const ids = new Set(vehicles.map((a) => a.id));

describe('asset editor catalogue', () => {
  it('lists every finished wagon, both beer wagons and every locomotive', () => {
    const wagons = [...wagonClasses.filter(finishedWagon), beerClass];
    for (const c of [...wagons, esslingenClass]) {
      const t = privateWagon(c.model);
      if (t) {
        const asset = vehicles.find(
          (a) =>
            a.id === (t.cargo === 'Spiritus' ? 'wagen:kessel' : 'wagen:topf'),
        );
        expect(
          asset?.variants.some((v) => v.id === t.id),
          c.model,
        ).toBe(true);
        continue;
      }
      expect(
        ids.has(c.key === 'pwpost' ? 'pwpost' : `wagen:${c.key}`),
        c.key,
      ).toBe(true);
    }
    for (const c of locomotiveClasses.filter(finishedLocomotive))
      expect(ids.has(`lok:${c.key}`), c.key).toBe(true);
  });
  it('makes the parts of every wagon and locomotive editable in every variant', () => {
    for (const asset of vehicles) {
      const family = assetFamily(asset);
      expect(family, asset.id).not.toBeNull();
      for (const { id: variant } of asset.variants) {
        const owners = new Set(
          [...owningFamilies(asset, variant).values()].map(familyOf),
        );
        expect(owners.has(family!), `${asset.id} ${variant}`).toBe(true);
        const params = assetParams(asset, variant);
        const editable = overridable(asset, variant, params).ids;
        expect(editable.size, `${asset.id} ${variant}`).toBeGreaterThan(20);
      }
    }
  });
  it('moves a saved part in the game model of every wagon and locomotive', () => {
    for (const asset of vehicles) {
      const variant = asset.variants[0].id;
      const params = assetParams(asset, variant);
      const [id, key] = [...overridable(asset, variant, params).ids][0];
      const build = () => asset.parts(variant, params, {});
      const at = (parts: ReturnType<typeof build>) =>
        parts.find((p) => p.id === id)!.position.z;
      const shift = { [key]: { shift: { x: 0, y: 0, z: 0.1 } } };
      const moved = withPartOverrides(assetFamily(asset)!, shift, build);
      expect(at(moved) - at(build()), asset.id).toBeCloseTo(0.1, 6);
    }
  });
});
