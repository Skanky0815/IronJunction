import { expect, it } from 'vitest';
import type { Part } from '../../src/rendering/modular/assembly';
import {
  G10_VARIANTS,
  g10HasCab,
  g10Parts,
} from '../../src/rendering/g10-model';
import type { G10Variant } from '../../src/rendering/g10-model';
import { OMK_VARIANTS } from '../../src/rendering/omk-geometry';
import type { OmkVariant } from '../../src/rendering/omk-geometry';
import { omkParts } from '../../src/rendering/omk-model';
import { OMMK_VARIANTS } from '../../src/rendering/ommk-spec';
import type { OmmkVariant } from '../../src/rendering/ommk-spec';
import { ommkParts } from '../../src/rendering/ommk-model';
import { smlParts } from '../../src/rendering/sml-model';

const shoes = (parts: Part[]) =>
  parts.filter((p) => /:brakes:\d:-?1$|^brakes:/.test(p.id)).length;
const wheels = (parts: Part[]) =>
  parts.filter((p) => /wheel:\d:-?1$/.test(p.id)).length;

it('shows brake shoes only on G10 variants with a brake cab', () => {
  for (const v of Object.keys(G10_VARIANTS) as G10Variant[]) {
    const parts = g10Parts(v);
    expect(shoes(parts)).toBe(g10HasCab(v) ? 4 : 0);
    expect(wheels(parts)).toBe(4);
  }
});

it('keeps brake shoes on every Omk, which always has a cab or a brake platform', () => {
  for (const v of Object.keys(OMK_VARIANTS) as OmkVariant[])
    expect(shoes(omkParts(v))).toBe(4);
});

it('drops brake shoes on Ommk and Sml without brake cab', () => {
  for (const v of Object.keys(OMMK_VARIANTS) as OmmkVariant[]) {
    expect(shoes(ommkParts(v))).toBe(v.includes('Cab') ? 4 : 0);
    expect(wheels(ommkParts(v))).toBe(4);
  }
  expect(shoes(smlParts(true))).toBe(4);
  expect(shoes(smlParts(false))).toBe(0);
});
