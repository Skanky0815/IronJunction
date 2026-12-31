import { expect, it } from 'vitest';
import { rollBarrel } from '../../src/rendering/barrel-skids';
import { handoff, rampCart } from '../../src/rendering/ramp-handoff';
import { placedFischwagen } from '../../src/rendering/fischwagen-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';

it.each([
  'Post',
  'Expressgut',
  'Seefisch',
  'Stückgut',
  'Getreidesäcke',
  'Kartoffeln',
] as const)('reverses the %s handoff for loading', (commodity) => {
  const load = (t: number, loading: boolean) =>
    handoff(commodity, t, 0.5, false, loading).find(
      (p) => p.id === 'ramp:shipment',
    )!.position;
  const cart = rampCart().position;
  expect(load(0, true)).toEqual({ ...cart, z: cart.z + 0.5 });
  for (const time of [0.6, 1.9, 2.2, 3.8]) {
    const a = load(time, true),
      b = load(4.8 - time, false);
    expect(a.x).toBeCloseTo(b.x);
    expect(a.y).toBeCloseTo(b.y);
    expect(a.z).toBeCloseTo(b.z);
  }
  expect(load(4.6, true).y).toBeLessThan(1.7);
});

it.each([-1, 1])(
  'opens the lower fish doors only on working side %s',
  (side) => {
    const door = (s: number, open: number) =>
      assemblyFaces(
        placedFischwagen(0, open).filter(
          (p) => p.id === `fischwagen:loading-door:0:${s}`,
        ),
      ).flatMap((f) => f.points);
    expect(door(-side, side)).toEqual(door(-side, 0));
    expect(door(side, side).some((p) => p.y * side > 1.75)).toBe(true);
    expect(door(side, 0).every((p) => p.y * side < 1.5)).toBe(true);
  },
);

it.each([0.24, 1.72])('keeps the barrel on the skids at rise %s', (rise) => {
  const slope = rise / 1.94;
  for (const t of [0.6, 1.5, 2.8, 3.7]) {
    const a = rollBarrel(t, false, 1, 0, rise)[0].position;
    const b = rollBarrel(6 - t, true, 1, 0, rise)[0].position;
    expect(a.y).toBeCloseTo(b.y);
    expect(a.z).toBeCloseTo(b.z);
    expect(
      (a.z + (a.y - 1.44) * slope - rise) / Math.hypot(1, slope),
    ).toBeCloseTo(0.302);
  }
});
