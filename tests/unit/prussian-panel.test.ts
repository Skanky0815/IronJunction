import { expect, it } from 'vitest';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placedT11Parts } from '../../src/rendering/t11-model';
import { panelPaint } from '../../src/rendering/prussian-panel';
import { G81 } from '../../src/rendering/g81-spec';

it.each(['t91', 't92', 't93', 't11', 't12', 't13', 't131p'] as const)(
  'zeigt die Zierlinien von %s auf beiden Seiten',
  (key) => {
    const counts = [0, Math.PI].map((angle) => {
      const parts = placedT11Parts(angle, false, undefined, key);
      const faces = assemblyFaces(parts).filter(
        (f) => panelPaint(f.color) && f.normal.y > 0,
      );
      expect(faces.length).toBeGreaterThan(0);
      expect(faces.every((f) => f.points.every((p) => p.y > 0))).toBe(true);
      expect(faces.filter((f) => f.color === G81.lining)).toHaveLength(
        (faces.length * 2) / 3,
      );
      return faces.length;
    });
    expect(counts[0]).toBe(counts[1]);
  },
);
it.each(['t9w', 't13o', 't13el', 't131'] as const)(
  'behält die eigene Lackierung von %s',
  (key) => {
    const parts = placedT11Parts(0, false, undefined, key);
    expect(parts.some((p) => p.shapes.some((s) => panelPaint(s.color)))).toBe(
      false,
    );
  },
);
