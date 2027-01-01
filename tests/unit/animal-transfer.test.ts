import { describe, expect, it } from 'vitest';
import {
  animalTransfer,
  cattleTransfer,
} from '../../src/rendering/animal-transfer';
import { animalRamp } from '../../src/rendering/animal-ramp';
import { transform } from '../../src/rendering/modular/assembly';

describe('Viehumschlag', () => {
  it.each([true, false])(
    'führt Großvieh einzeln durch das offene Tor (Pferd %s)',
    (horses) => {
      const ramp = animalRamp(horses, 1.32);
      for (const loading of [false, true]) {
        let crossed = false;
        for (let i = 0; i < 24; i++) {
          const parts = horses
            ? animalTransfer(true, i / 2, loading, 1.32)
            : cattleTransfer(i, loading, 1.32);
          const animal = parts.find(
            (q) => q.id === (horses ? 'stock:horse' : 'stock:cow'),
          )!;
          expect(animal.position.z).toBeCloseTo(ramp.floor(animal.position.y));
          expect(parts.some((q) => q.id === 'stock:supplies')).toBe(horses);
          if (Math.abs(animal.position.y - ramp.end) > 1.65) continue;
          crossed = true;
          for (const side of ['left', 'right'])
            expect(
              parts.find((q) => q.id === 'stock:gate:' + side)!.angle,
            ).toBeCloseTo(Math.PI / 2);
        }
        expect(crossed).toBe(true);
      }
    },
  );

  it.each([true, false])(
    'hält das Gatter beim Durchgang offen (Beladen %s)',
    (load) => {
      const end = animalRamp(false, 1.3).end;
      let passages = 0;
      for (let t = 0; t < 24; t += 0.5) {
        const parts = animalTransfer(false, t, load, 1.3);
        expect(parts.some((q) => q.id === 'stock:waiting:0')).toBe(
          load ? t < 12 : t >= 12,
        );
        const sheep = parts.find((q) => q.id === 'stock:sheep:0')!;
        if (Math.abs(sheep.position.y - end) >= 1) continue;
        passages++;
        for (const side of ['left', 'right'])
          expect(
            parts.find((q) => q.id === 'stock:gate:' + side)!.angle,
          ).toBeCloseTo(Math.PI / 2);
      }
      expect(passages).toBeGreaterThan(0);
    },
  );
  it.each([true, false])(
    'führt Tiere über den Übergang in beide Richtungen (Pferde %s)',
    (horses) => {
      const ramp = animalRamp(horses, 1.3);
      const id = horses ? 'stock:horse' : 'stock:sheep:0';
      const at = (s: number, load: boolean) =>
        animalTransfer(horses, s, load, 1.3).find((q) => q.id === id)!;
      for (const t of [0.25, 2, 4, 6, 8, 10, 11.75]) {
        const out = at(t, false),
          back = at(12 - t, true);
        expect(out.position.y).toBeCloseTo(back.position.y);
        expect(out.angle).toBeCloseTo(-back.angle);
        expect(out.position.z).toBeCloseTo(ramp.floor(out.position.y));
        expect(back.position.z).toBeCloseTo(ramp.floor(back.position.y));
      }
    },
  );
  it.each([true, false])(
    'hält die Hufe oberhalb der Lauffläche (Pferde %s)',
    (horses) => {
      const ramp = animalRamp(horses, 1.35);
      for (const load of [false, true])
        for (const t of [0.1, 3.8, 5, 6.6, 8.5, 10, 11.2]) {
          const parts = animalTransfer(horses, t, load, 1.35);
          const walking = parts.filter((q) =>
            horses ? q.id === 'stock:gait' : q.id.startsWith('stock:sheep:'),
          );
          expect(walking).toHaveLength(horses ? 1 : 2);
          for (const q of walking) {
            const feet = q.shapes.filter(
              (shape) =>
                shape.kind === 'tube' &&
                shape.radius === (horses ? 0.069 : 0.04),
            );
            expect(feet).toHaveLength(4);
            for (const hoof of feet) {
              if (hoof.kind !== 'tube') throw Error('Huf fehlt');
              const tip = transform(hoof.to, q.position, q.angle);
              expect(tip.z).toBeGreaterThanOrEqual(ramp.floor(tip.y));
              expect(Math.abs(tip.x)).toBeLessThan(ramp.width);
            }
          }
        }
    },
  );
});
