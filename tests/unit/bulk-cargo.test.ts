import { expect, it } from 'vitest';
import {
  BULK_LOADS,
  bulkLoadOf,
  bulkSuffix,
} from '../../src/rendering/cargo-bed';
import type { Part } from '../../src/rendering/modular/assembly';
import { ommkParts } from '../../src/rendering/ommk-model';
import {
  OMMK,
  ommkSpec,
  type OmmkVariant,
} from '../../src/rendering/ommk-spec';
import { ommkVehicleVariant } from '../../src/rendering/ommk-vehicle';
import { omkVehicleVariant } from '../../src/rendering/omk-vehicle-layout';

const points = (parts: Part[]) =>
  parts
    .filter((p) => p.id.includes('cargo:'))
    .flatMap((p) => p.shapes)
    .flatMap((s) => (s.kind === 'surface' ? s.points : []));

it('maps every loose commodity to its own heap', () => {
  expect(
    [
      'Kohle',
      'Koks',
      'Erz',
      'Sand',
      'Rüben',
      'Schotter',
      'Kalkstein',
      'Kies',
    ].map(bulkLoadOf),
  ).toEqual([
    'coal',
    'coke',
    'ore',
    'sand',
    'beets',
    'gravel',
    'limestone',
    'gravel',
  ]);
  expect(bulkLoadOf('Stückgut')).toBeNull();
  const wagon = { model: 'Ommk · A10', brakeCab: true, load: 20 };
  expect(ommkVehicleVariant({ ...wagon, cargo: 'Erz' })).toBe('normalCabOre');
  expect(ommkVehicleVariant({ ...wagon, cargo: 'Koks' })).toBe('normalCabCoke');
  expect(omkVehicleVariant({ ...wagon, cargo: 'Rundholz' })).toBe('cabTimber');
  expect(omkVehicleVariant({ ...wagon, cargo: 'Sand' })).toBe('cabSand');
});

it.each(['normalCab', 'normalPlain', 'highCab'] as const)(
  '%s shows a crown above the wall for every bulk load without piercing it',
  (body) => {
    for (const load of BULK_LOADS) {
      const variant = `${body}${bulkSuffix(load)}` as OmmkVariant;
      const full = points(ommkParts(variant, 1)),
        half = points(ommkParts(variant, 0.5));
      const top = (ps: typeof full) => Math.max(...ps.map((p) => p.z));
      expect(top(full)).toBeGreaterThan(ommkSpec(variant).top);
      expect(top(half)).toBeLessThan(ommkSpec(variant).top);
      for (const p of full)
        expect(Math.abs(p.y)).toBeLessThanOrEqual(OMMK.innerHalfWidth);
    }
  },
);
