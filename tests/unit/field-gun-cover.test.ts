import { describe, expect, it } from 'vitest';
import { fieldGunCover } from '../../src/rendering/field-gun-cover';
import {
  fieldGunBarrel,
  fieldGunShield,
  fieldGunTrail,
} from '../../src/rendering/field-gun-body';
import {
  fieldGunAxle,
  fieldGunWheel,
} from '../../src/rendering/field-gun-wheels';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placeAssembly, point } from '../../src/rendering/modular/assembly';
import type { Part } from '../../src/rendering/modular/assembly';

const faces = (shapes: Part['shapes']) =>
  assemblyFaces(
    placeAssembly(
      { id: 'g', parts: [{ id: 'g', origin: point(), shapes }] },
      {},
    ),
  ).flatMap((f) => f.points);

describe('Plane über dem Feldgeschütz', () => {
  it('deckt Rohr, Schild, Räder und Lafette ohne Durchstoßen ab', () => {
    const cover = faces(fieldGunCover());
    const gun = faces([
      ...fieldGunWheel(-1),
      ...fieldGunWheel(1),
      ...fieldGunAxle(),
      ...fieldGunShield(),
      ...fieldGunBarrel(),
      ...fieldGunTrail(),
    ]);
    const slice = (x: number, pts: typeof cover) =>
      pts.filter((p) => Math.abs(p.x - x) < 0.06);
    for (let x = -3.3; x <= 1.9; x += 0.1) {
      const inside = slice(x, gun);
      const hull = slice(x, cover);
      if (!inside.length || !hull.length) continue;
      const top = Math.max(...hull.map((p) => p.z));
      const half = Math.max(...hull.map((p) => Math.abs(p.y)));
      expect(Math.max(...inside.map((p) => p.z))).toBeLessThan(top + 0.02);
      expect(Math.max(...inside.map((p) => Math.abs(p.y)))).toBeLessThan(
        half + 0.02,
      );
    }
  });
});
