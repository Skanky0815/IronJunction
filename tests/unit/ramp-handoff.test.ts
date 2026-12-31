import { isDairy } from '../../src/rendering/cold-freight';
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
  'Trinkmilch',
  'Käse',
] as const)('reverses the %s handoff for loading', (commodity) => {
  const load = (t: number, loading: boolean) =>
    handoff(commodity, t, 0.5, false, loading).find(
      (p) => p.id === 'ramp:shipment',
    )!.position;
  const cart = rampCart(isDairy(commodity)).position;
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

it('rolls a tilted milk can and returns with the empty hand truck', () => {
  const truck = (t: number, load = false) =>
    handoff('Rohmilch', t, 0, true, load);
  const can = (t: number, load = false) =>
    truck(t, load).find((p) => p.id === 'ramp:shipment');
  expect(can(2)).toEqual(can(10, true));
  expect(can(4.4)!.position.y).toBeGreaterThan(can(0)!.position.y);
  expect(can(8.5)!.position).toEqual(can(10)!.position);
  expect(can(10)!.position.x).toBeCloseTo(-0.51);
  expect(truck(2).filter((p) => p.id.endsWith(':torso'))).toHaveLength(2);
  expect(truck(5.5).filter((p) => p.id.startsWith('ramp:wheel:'))).toHaveLength(
    2,
  );
});
