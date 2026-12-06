import { expect, it } from 'vitest';
import { placedG81Parts } from '../../src/rendering/g81-model';
import { placedP8Parts } from '../../src/rendering/p8-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import type { PlacedPart } from '../../src/rendering/modular/assembly';

const span = (parts: PlacedPart[], id: string) => {
  const xs = assemblyFaces(parts.filter((p) => p.id === id)).flatMap((f) =>
    f.points.map((p) => p.x),
  );
  return [Math.min(...xs), Math.max(...xs)];
};

it.each([
  ['g81', placedG81Parts(0) as PlacedPart[]],
  ['p8', placedP8Parts(0) as PlacedPart[]],
])('bridges the cab to tender gap of the %s', (name, parts) => {
  const plates = parts.filter((p) => p.id.endsWith(':fall-plate'));
  expect(plates.map((p) => p.id)).toEqual([`${name}:fall-plate`]);
  const [tip, hinge] = span(parts, `${name}:fall-plate`),
    [cabRear] = span(parts, `${name}:cab-floor`),
    [, tenderFront] = span(parts, `${name}:tender-details`);
  expect(hinge).toBeGreaterThan(cabRear);
  expect(tip).toBeLessThan(tenderFront);
});
