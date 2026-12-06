import { describe, expect, it } from 'vitest';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { placedSmlParts } from '../../src/rendering/sml-model';
import { smlLength } from '../../src/rendering/sml-spec';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { smlGameSetup } from '../../src/review/sml-game-setup';
import { isSmlVehicle, smlLoad } from '../../src/rendering/sml-vehicle';

describe('Sml-Geometrie und Kartenanschlüsse', () => {
  it('hält beide Stirnfenster des Bremserhauses frei und verglast sie', () => {
    const cab = placedSmlParts(true, 'empty').find(
      (part) => part.id === 'sml:brake-cab',
    )!;
    for (const x of [0, 1.03]) {
      expect(
        cab.shapes.some(
          (shape) =>
            shape.kind === 'surface' &&
            shape.alpha === 0.18 &&
            shape.points.every((p) => Math.abs(p.x - x - 0.035) < 1e-8),
        ),
      ).toBe(true);
      expect(
        cab.shapes.some(
          (shape) =>
            shape.kind === 'box' &&
            shape.from.x <= x + 0.035 &&
            shape.from.x + shape.size.x >= x + 0.035 &&
            shape.from.y < 0 &&
            shape.from.y + shape.size.y > 0 &&
            shape.from.z < 2.7 &&
            shape.from.z + shape.size.z > 2.7,
        ),
      ).toBe(false);
    }
  });

  it.each([false, true])(
    'hält den Rahmen unter dem Boden, Bremserhaus %s',
    (cab) => {
      const parts = placedSmlParts(cab, 'empty');
      const frame = parts.find((p) => p.id === 'sml:frame')!;
      const floor = parts.find((p) => p.id === 'sml:floor')!;
      const top = Math.max(
        ...frame.shapes.map((s) =>
          s.kind === 'box' ? s.from.z + s.size.z : 0,
        ),
      );
      const bottom = Math.min(
        ...floor.shapes.map((s) => (s.kind === 'box' ? s.from.z : Infinity)),
      );
      expect(top).toBeLessThanOrEqual(bottom);
      const board = floor.shapes[0];
      expect(board.kind === 'box' && board.from.x).toBeCloseTo(
        -smlLength(cab) / 2 + 0.65,
      );
    },
  );

  it.each([0, Math.PI / 2, Math.PI, -Math.PI / 2])(
    'dreht Anker gemeinsam mit dem Modell um %s',
    (angle) => {
      const parts = placedSmlParts(true, 'empty', angle);
      for (const end of [-1, 1]) {
        const expected = transform(
          point((end * smlLength(true)) / 2, 0, 1.04),
          point(),
          angle,
        );
        const actual = assemblyAnchor(parts, 'sml', `couplingTrigger:${end}`)!;
        expect(actual.x).toBeCloseTo(expected.x);
        expect(actual.y).toBeCloseTo(expected.y);
        expect(actual.z).toBeCloseTo(expected.z);
      }
    },
  );

  it('stellt gültige Sml-Wagen ohne Änderung des Grundbestands bereit', () => {
    const s = smlGameSetup();
    const wagons = s.purchases.map((purchase) => s.vehicles[purchase.id]);
    expect(wagons).toHaveLength(3);
    expect(wagons.every(isSmlVehicle)).toBe(true);
    expect(s.vehicles['wagen-04'].model).toBe('G · Gedeckter Verbandswagen');
    for (const v of wagons) {
      for (const end of [-1, 1] as const) {
        const tail = vehicleTailAnchors(v, end);
        expect(tail.evidence).toBe('model');
        expect(tail.upper).toHaveLength(2);
        expect(tail.upper.every((p) => Number.isFinite(p.x + p.y + p.z))).toBe(
          true,
        );
      }
    }
  });

  it.each([false, true])(
    'setzt die Schlusszeichen über die Pufferbohle, Bremserhaus %s',
    (cab) => {
      const parts = placedSmlParts(cab, 'empty');
      for (const end of [-1, 1]) {
        for (const side of [-1, 1]) {
          const tail = assemblyAnchor(parts, 'sml', `tail:${end}:${side}`)!;
          expect(tail.x).toBeCloseTo(end * (smlLength(cab) / 2 - 0.55));
          expect(tail.y).toBeCloseTo(side * 0.875);
          expect(tail.z).toBeCloseTo(1.18);
        }
      }
    },
  );

  it('wählt Ladung aus dem bestätigten Fahrzeugzustand', () => {
    expect(smlLoad({ load: 0, cargo: 'Rundholz' })).toBe('empty');
    expect(smlLoad({ load: 14, cargo: 'Rundholz' })).toBe('logs');
    expect(smlLoad({ load: 14, cargo: 'Schnittholz' })).toBe('boards');
  });
});
