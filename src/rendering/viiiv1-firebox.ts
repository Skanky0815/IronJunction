import { point } from './modular/assembly';
import { tubeSides } from './modular/mesh';
import { surface } from './platform-primitives';
import { G3 } from './g3-spec';

function section(x: number, blend: number, radius: number) {
  const count = tubeSides(radius);
  return Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count;
    const y = Math.cos(angle),
      z = Math.sin(angle);
    const scale = (1 - blend) / (y ** 6 + z ** 6) ** (1 / 6);
    return point(
      x,
      y * (0.728 * scale + radius * blend),
      2.26 + z * ((z < 0 ? 1.02 : 0.765) * scale + radius * blend),
    );
  });
}

export const hartmannJoint = 1.51;

export function hartmannFirebox(radius: number) {
  const rings = [
    section(-0.32, 0, radius),
    section(1.25, 0, radius),
    section(1.39, 0.35, radius),
    section(hartmannJoint, 1, radius),
  ];
  return rings.slice(1).flatMap((front, k) => {
    const rear = rings[k];
    return rear.map((a, i) => {
      const j = (i + 1) % rear.length;
      return surface([a, rear[j], front[j], front[i]], G3.green);
    });
  });
}
