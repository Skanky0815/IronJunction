import { G81_WATER_INLET } from '../shared/g81-geometry';
import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export const G81_WATER_HATCH = { ...G81_WATER_INLET };
export function g81WaterHatch() {
  const origin = point(G81_WATER_HATCH.x, 0, G81.tenderDeckZ);
  return [
    g81Part('water-neck', capsule(0, 0.04), 'tender', origin),
    g81Part(
      'water-lid',
      [
        ...capsule(0.04, 0.085),
        tube(point(0, -0.13, 0.115), point(0, 0.13, 0.115), 0.018, G81.green),
      ],
      'tender',
      origin,
    ),
  ];
}
function capsule(lo: number, hi: number) {
  const ring = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 9 }, (_, j) => {
      const a = (i * Math.PI) / 2 + (j * Math.PI) / 16;
      return point(
        (i === 0 || i === 3 ? 1 : -1) * 0.07 + 0.21 * Math.cos(a),
        (i < 2 ? 1 : -1) * 0.34 + 0.21 * Math.sin(a),
        lo,
      );
    }),
  ).flat();
  const top = ring.map((p) => ({ ...p, z: hi }));
  return [
    surface([...ring].reverse(), G81.green),
    surface(top, G81.green),
    ...ring.map((p, i) => {
      const j = (i + 1) % ring.length;
      return surface([p, ring[j], top[j], top[i]], G81.green);
    }),
  ];
}
