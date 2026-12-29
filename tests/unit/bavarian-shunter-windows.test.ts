import { expect, it } from 'vitest';
import { placedDii } from '../../src/rendering/dii-model';
import { placedR33 } from '../../src/rendering/r33-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { g10SideFaces } from '../../src/rendering/g10-side-view';

for (const [model, place] of [
  ['D II', placedDii],
  ['R 3/3', placedR33],
] as const) {
  it.each([0, Math.PI])(
    `${model} zeigt bei %f rad die bauartspezifischen Seitenfenster und je zwei Stirnfenster`,
    (angle) => {
      const glass = assemblyFaces(place(angle)).filter(
        (q) => q.material === 'windowGlass',
      );
      const dii = model === 'D II';
      expect(glass).toHaveLength(dii ? 5 : 8);
      expect(glass.every((q) => q.alpha > 0 && q.alpha < 1)).toBe(true);
      expect(g10SideFaces(glass)).toHaveLength(dii ? Number(angle === 0) : 2);
      for (const sign of [-1, 1]) {
        expect(glass.filter((q) => sign * q.normal.x > 0.99)).toHaveLength(2);
        expect(glass.filter((q) => sign * q.normal.y > 0.99)).toHaveLength(
          dii ? Number(sign * Math.cos(angle) > 0) : 2,
        );
      }
    },
  );
}
