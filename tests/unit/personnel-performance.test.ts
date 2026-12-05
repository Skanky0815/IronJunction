import { expect, it, vi } from 'vitest';
import * as g10Model from '../../src/rendering/g10-model';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';

it('ermittelt beide Trittanker nur einmal je Wagenbauart und schützt gespeicherte Anker', () => {
  const build = vi.spyOn(g10Model, 'placedG10Parts');
  const spec = wagonClasses.find((c) => c.key === 'g')!;
  const a = wagonVehicle(spec, {
    id: 'performance-a',
    number: '1',
    owner: 'K.P.E.V.',
  });
  const b = { ...a, id: 'performance-b' };
  const first = wagonPersonnelAnchor(a, 1)!;
  const original = { ...first };
  first.x = 999;
  for (let cycle = 0; cycle < 120; cycle++) {
    expect(wagonPersonnelAnchor(b, 1)).toEqual(original);
    expect(wagonPersonnelAnchor(b, -1)).toBeTruthy();
  }
  expect(build).toHaveBeenCalledTimes(1);
  build.mockRestore();
});
