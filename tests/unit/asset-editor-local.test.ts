import { badenWideCar, baden99Car } from '../../src/shared/baden-local';
import { earlyCar } from '../../src/shared/wue-early';
import {
  movedParts,
  newCollisions,
} from '../../src/review/asset-editor/editor-collisions';
import { partBounds } from '../../src/review/asset-editor/editor-geometry';
import { expect, it } from 'vitest';
import { editorAsset } from '../../src/review/asset-editor/editor-catalogue';
import {
  assetFamily,
  assetParams,
} from '../../src/review/asset-editor/editor-family';
import { buildParts } from '../../src/review/asset-editor/editor-build';
import { targetOfAsset } from '../../src/review/asset-editor/editor-targets';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';

it.each([
  'wueGep',
  'wueA',
  'wueB',
  'wueBOlive',
  'wueC',
  'wueCIV',
  'wueBC39',
  'badABBi96',
  'badCCi97',
  'badABBi99',
  'badABBi03',
  'badABCCi02',
  'badCCi99',
  'badCCi02',
  'wueC72',
  'wueE',
  'wueE4',
  'badBCi95',
  'badBi98',
  'badBi12',
  'saxSummer',
  'saxFourth',
  'badCid87',
  'badCi92',
  'badCi10',
  'badCi01',
  'badBCi11',
  'badDi11',
  'prBCi86',
  'prCi86',
  'prCi86b',
  'prDi86',
  'ci05',
  'di08',
  'bcl05',
  'cl06a',
  'cl06b',
  'pwpostl',
  'gwl',
])(
  'previews %s with game parts, working doors, wheels and staff anchors',
  (key) => {
    const asset = editorAsset('wagen:' + key),
      v = asset.vehicle!('standard');
    const params = assetParams(asset, 'standard');
    const preview = (state: Record<string, number>) =>
      buildParts(asset, 'standard', params, state);
    const rest = preview({}),
      moving = preview({
        wheel: 0.13,
        door: 1,
        side: -1,
        cargo: 1,
        service: 1,
        loaded: 1,
        inside: 1,
      });
    expect(rest).toEqual(vehicleEntry(v)!.parts!(v));
    const anchors = asset.anchors(params);
    expect(anchors['brakeman:stand']).toBeDefined();
    for (const e of [-1, 1]) {
      expect(anchors['shunter:' + e]).toEqual(rest[0].anchors!['shunter:' + e]);
      expect(anchors['couplingTrigger:' + e].x).toBeCloseTo((e * v.length) / 2);
    }
    const changed = (id: string) => {
      const a = rest.find((p) => p.id === 'local:' + id)!;
      const b = moving.find((p) => p.id === a.id)!;
      expect(b).toBeDefined();
      return [a, b];
    };
    for (const id of [
      'door:1',
      'door:-1',
      key === 'wueGep' ||
      earlyCar(key) ||
      key === 'wueBC39' ||
      key === 'wueC72' ||
      key === 'badABBi96' ||
      key === 'badCCi97' ||
      badenWideCar(key) ||
      baden99Car(key)
        ? 'wheel-spokes:bogie:1:axle:1'
        : 'wheel-spokes:0:1',
      'gate:1:-1',
    ]) {
      const [a, b] = changed(id);
      expect(a).not.toEqual(b);
    }
    const [a, b] = changed('gate:1:1');
    expect(a).toEqual(b);
    const van = key === 'gwl' || key === 'pwpostl';
    expect(assetFamily(asset)).toBe(van ? key : 'local');
    expect(targetOfAsset(asset)?.file).toBe(
      'src/rendering/params/' + (van ? key : 'local') + '.params.json',
    );
    if (van || key === 'wueGep') {
      expect(
        moving.filter((p) => p.id.startsWith('local:parcels:')),
      ).toHaveLength(4);
      expect(changed('load:-1')[1].position.x).toBeCloseTo(-1.59);
      expect(changed('load:1')[1].position.x).toBe(0);
    }
  },
);

it.each([
  'wueGep',
  'wueA',
  'wueB',
  'wueBOlive',
  'wueC',
  'wueCIV',
  'wueBC39',
  'badABBi96',
  'badCCi97',
  'badABBi99',
  'badABBi03',
  'badABCCi02',
  'badCCi99',
  'badCCi02',
  'wueC72',
  'wueE',
  'wueE4',
  'badBCi95',
  'badBi98',
  'badBi12',
  'saxSummer',
  'saxFourth',
  'badCid87',
  'badCi92',
  'badCi10',
  'badCi01',
  'badBCi11',
  'badDi11',
  'prBCi86',
  'prCi86',
  'prCi86b',
  'prDi86',
  'ci05',
  'di08',
  'bcl05',
  'cl06a',
  'cl06b',
  'pwpostl',
  'gwl',
])('keeps %s clear through the opening cycle on either side', (key) => {
  const asset = editorAsset('wagen:' + key);
  const params = assetParams(asset, 'standard');
  const build = (state: Record<string, number>) =>
    buildParts(asset, 'standard', params, state);
  const rest = build({}),
    before = partBounds(rest);
  for (const side of [-1, 1])
    for (const t of [0.25, 0.5, 0.87, 1]) {
      const parts = build({ door: t, cargo: t, service: t, side, loaded: 1 });
      expect(
        newCollisions(partBounds(parts), before, movedParts(parts, rest)),
        key + ' ' + side + ' ' + t,
      ).toEqual([]);
    }
});
