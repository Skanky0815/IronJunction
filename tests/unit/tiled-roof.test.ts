import { expect, it } from 'vitest';
import { blockRoofProfile } from '../../src/rendering/block-post-roof-layout';
import type { BuildingRoofProfile } from '../../src/rendering/building-roof-layout';
import { tiledRoofSheets } from '../../src/rendering/building-tiled-roof';
import {
  shapeDetail,
  withDetail,
} from '../../src/rendering/modular/shape-detail';
import {
  signalBoxLayout,
  signalBoxRoofLayout,
} from '../../src/rendering/signal-box-layout';

const roofs: [string, BuildingRoofProfile][] = [
  ['standard', signalBoxRoofLayout(signalBoxLayout('standard'))],
  ['compact', signalBoxRoofLayout(signalBoxLayout('compact'))],
  ['block post', blockRoofProfile(false)],
  ['steep block post', blockRoofProfile(true)],
];

it.each(roofs)('keeps the entire %s roof covered at far zoom', (_, profile) => {
  const tiles = tiledRoofSheets(profile).filter(
    (s) => s.material === 'hutRoof',
  );
  expect(tiles.length).toBeGreaterThan(0);
  const levels = withDetail('building', () => tiles.map(shapeDetail));
  expect(Math.max(...levels)).toBe(0);
});
