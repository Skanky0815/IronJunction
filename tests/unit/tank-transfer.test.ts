import { describe, expect, it } from 'vitest';
import { kesselAnchors } from '../../src/rendering/kessel-model';
import { tankPumping, tankTransfer } from '../../src/rendering/tank-transfer';
import {
  transform,
  type PlacedPart,
} from '../../src/rendering/modular/assembly';

function tubeAt(parts: PlacedPart[], id: string, index: number) {
  const part = parts.find((x) => x.id === 'tank-transfer:' + id)!;
  const shape = part.shapes[index];
  if (shape.kind !== 'tube') throw Error(id);
  return {
    ...shape,
    from: transform(shape.from, part.position, part.angle),
    to: transform(shape.to, part.position, part.angle),
  };
}

describe('Kesselwagen am Pumpenstand', () => {
  it.each([true, false])(
    'schließt den Schlauch in beiden Richtungen am Auslass an (Bremserhaus %s)',
    (cab) => {
      const outlet = kesselAnchors(cab).outlet;
      for (const side of [-1, 1]) {
        const transfer = (progress: number) =>
          tankTransfer(
            false,
            progress * 120,
            true,
            0.42,
            progress,
            side * outlet.x,
          );
        for (const t of [0.12, 0.42, 0.88]) {
          const coupling = tubeAt(transfer(t), 'coupling', 0);
          expect(coupling.from.x).toBeCloseTo(side * outlet.x);
          expect(coupling.from.y).toBeCloseTo(1.39);
          expect(coupling.from.z).toBeCloseTo(outlet.z + 0.42);
        }
        for (const t of [0, 1])
          expect(tubeAt(transfer(t), 'coupling', 0).from.y).toBeGreaterThan(
            1.8,
          );
      }
    },
  );

  it('dreht das Schwungrad erst nach dem Öffnen und stoppt es vor dem Schließen', () => {
    const spoke = (t: number, loading = true) =>
      tubeAt(tankTransfer(true, t * 120, loading, 0.5, t), 'flywheel', 0);
    for (const t of [0, 0.085, 0.91, 1]) {
      expect(tankPumping(t)).toBe(false);
      expect(spoke(t)).toEqual(spoke(0));
    }
    expect(tankPumping(0.25)).toBe(true);
    expect(spoke(0.25)).not.toEqual(spoke(0.26));
    expect(spoke(0.25)).not.toEqual(spoke(0.25, false));
  });

  it('führt den Ventilhebel mit der Hand und lässt den Pumpenanschluss ortsfest', () => {
    for (const t of [0.085, 0.1, 0.6, 0.9]) {
      const parts = tankTransfer(false, 120 * t, false, 0.5, t);
      const worker = parts.find((p) => p.id === 'personnel:brakeman')!;
      const hand = transform(
        worker.anchors!.rightHand,
        worker.position,
        worker.angle,
      );
      const grip = tubeAt(parts, 'coupling', 6);
      expect(hand.x).toBeLessThan(grip.from.x);
      expect(hand.x).toBeGreaterThan(grip.to.x);
      expect(hand.y).toBeCloseTo(grip.from.y);
      expect(hand.z).toBeCloseTo(grip.from.z);
      expect(tubeAt(parts, 'hose', 8).to).toEqual({
        x: 0.35,
        y: 3.19,
        z: 0.41,
      });
    }
  });
});
