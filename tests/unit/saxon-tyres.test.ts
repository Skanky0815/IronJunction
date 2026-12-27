import { expect, it } from 'vitest';
import { placedItv } from '../../src/rendering/itv-model';
import {
  placedVIIIV1Parts,
  placedXIIH2Parts,
} from '../../src/rendering/s3-model';
import { earlyParts } from '../../src/rendering/g12-drawing';
import { regionalModel } from '../../src/rendering/g12-liveries';
import { LOCO_PAINT, saxonSteel } from '../../src/rendering/loco-paint';

it.each([
  ['I TV', placedItv],
  ['VIII V1', placedVIIIV1Parts],
  ['XII H2', placedXIIH2Parts],
  ['XIII H (1917)', earlyParts('g121-sachsen')],
  ['XIII H', regionalModel('sachsen').placed],
] as const)('%s hat blanke Radreifen und rote Radsterne', (_, place) => {
  const parts = place(0);
  const rims = parts.filter((p) => p.id.endsWith(':rim'));
  expect(rims.length).toBeGreaterThan(0);
  for (const rim of rims) {
    const colors = new Set(rim.shapes.map((shape) => shape.color));
    expect(colors.has(saxonSteel)).toBe(true);
    expect(colors.has(LOCO_PAINT.red)).toBe(true);
    expect(colors.has(LOCO_PAINT.motion)).toBe(false);
  }
});
