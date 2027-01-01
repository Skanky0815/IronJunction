import { describe, it, expect } from 'vitest';
import { heavyTransfer } from '../../src/rendering/heavy-transfer';

describe('Schwerlastumschlag', () => {
  it.each([
    ['Schienen', 7.1, 3],
    ['Stahlprofile', 4.4, 2],
    ['Maschinen', 7.1, 4],
  ] as const)(
    'hebt %s vor dem Quertransport über die Rungen',
    (goods, halfLength, count) => {
      const at = (t: number, loading = true) =>
        heavyTransfer(goods, t, loading, 1.7, halfLength);
      const cargo = (t: number) =>
        at(t).filter((q) => q.id.startsWith('heavy:load:'));
      expect(cargo(0)).toHaveLength(count);
      expect(cargo(0).every((q) => q.position.y > 4)).toBe(true);
      const feed = goods === 'Maschinen' ? 0 : 3;
      if (feed) {
        const start = cargo(0)[0].position;
        expect(cargo(1.5)[0].position.x).toBeCloseTo(start.x + 1.26);
        expect(cargo(3)[0].position.x).toBeCloseTo(start.x + 2.52);
        expect(cargo(3)[0].position.z).toBeCloseTo(start.z);
      }
      for (let i = 0; i < count; i++) {
        const time = feed + ((24 - feed) * (i + 0.4)) / count;
        const load = cargo(time)[i];
        const yoke = at(time).find((q) => q.id === 'heavy:yoke')!;
        expect(load.position.z).toBeGreaterThan(3.7);
        expect(load.position.y).toBeGreaterThan(1.4);
        expect(load.position.y).toBeLessThan(3);
        expect(yoke.position.y).toBeCloseTo(load.position.y);
        expect(yoke.position.x).toBeCloseTo(load.position.x);
        expect(
          yoke.shapes.filter((q) => q.kind === 'tube' && q.radius === 0.031),
        ).toHaveLength(2);
        const unloading = at(24 - time, false).find((q) => q.id === load.id)!;
        expect(unloading.position.y).toBeCloseTo(load.position.y);
      }
      expect(cargo(24).every((q) => q.position.y === 0)).toBe(true);
      if (goods !== 'Maschinen') {
        expect(at(21).some((q) => q.id === 'heavy:ties')).toBe(false);
        expect(at(24).some((q) => q.id === 'heavy:ties')).toBe(true);
      }
    },
  );
  it.each([-1, 1])(
    'hält Lastwagen beim Befahren der Kopframpe auf gleicher Höhe, Richtung %i',
    (facing) => {
      const trucks = (t: number) =>
        heavyTransfer('Größere Fahrzeuge', t, true, 1.7, 7.1, facing).filter(
          (q) => q.id.startsWith('heavy:truck:'),
        );
      const initial = trucks(0);
      expect(initial).toHaveLength(2);
      expect(initial[0].position.x * facing).toBeLessThan(-8.55);
      for (const t of [0, 5, 10, 15, 20, 24]) {
        const [a, b] = trucks(t);
        expect(a.position.z).toBeCloseTo(1.82);
        expect(b.position.z).toBeCloseTo(a.position.z);
        expect((a.position.x - b.position.x) * facing).toBeGreaterThan(4.72);
      }
      expect(trucks(24)[0].shapes.length).toBeGreaterThan(
        initial[0].shapes.length,
      );
      expect(trucks(24)[0].position.x * facing).toBeCloseTo(3.55);
    },
  );
});
