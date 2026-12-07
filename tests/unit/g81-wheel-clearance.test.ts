import { expect, it } from 'vitest';
import { g81Parts } from '../../src/rendering/g81-model';
import { G81 } from '../../src/rendering/g81-spec';
import type { Box } from '../../src/rendering/modular/assembly';

it('keeps G 8.1 bodywork boxes out of the coupled wheels', () => {
  const r = G81.radius,
    hits: string[] = [];
  for (const p of g81Parts('model')) {
    if (/wheel|spokes|counterweight|axle/.test(p.id)) continue;
    for (const s of p.shapes.filter((s): s is Box => s.kind === 'box')) {
      const x0 = s.from.x + p.origin.x,
        x1 = x0 + s.size.x,
        z0 = s.from.z + p.origin.z,
        z1 = z0 + s.size.z;
      const inPlane = [1, -1].some(
        (side) =>
          s.from.y < side * 0.78 + 0.07 &&
          s.from.y + s.size.y > side * 0.78 - 0.07,
      );
      for (const a of G81.axles) {
        const cx = Math.max(x0, Math.min(a, x1)),
          cz = Math.max(z0, Math.min(r, z1));
        if (inPlane && Math.hypot(cx - a, cz - r) < r - 0.01)
          hits.push(`${p.id} at axle ${a.toFixed(2)}`);
      }
    }
  }
  expect(hits).toEqual([]);
});
