import { point } from './modular/assembly';
import type { Part, Surface, Vec3 } from './modular/assembly';
import { coalTube, tipPoint } from './coal-bunker-geometry';
type Shapes = Part['shapes'];
const DUST = 0x242521;
const noise = (i: number) => {
  const n = Math.imul(i + 1, 374761393);
  return (Math.imul(n ^ (n >>> 13), 1274126177) >>> 0) / 4294967296;
};

function patch(
  center: Vec3,
  u: Vec3,
  v: Vec3,
  seed: number,
  alpha: number,
  color = DUST,
): Surface {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      r = 0.65 + noise(seed + i) * 0.35;
    return point(
      center.x + r * (u.x * Math.cos(a) + v.x * Math.sin(a)),
      center.y + r * (u.y * Math.cos(a) + v.y * Math.sin(a)),
      center.z + r * (u.z * Math.cos(a) + v.z * Math.sin(a)),
    );
  });
  return { kind: 'surface', points, color, alpha };
}

export function bansenDust(): Shapes {
  return Array.from({ length: 76 }, (_, i) => {
    const apron = i < 30,
      x = -7.7 + noise(i) * 6.2,
      y = apron ? -1.3 + noise(i + 7) * 0.38 : -6.1 + noise(i + 13) * 4.1;
    return patch(
      point(x, y, apron ? 0.066 : 0.185),
      point(0.13 + noise(i + 3) * 0.27),
      point(0, 0.06 + noise(i + 9) * 0.16),
      i,
      0.16 + noise(i + 5) * 0.16,
    );
  });
}

export function wallGrime(x: number, y: number, w: number, d: number): Shapes {
  const horizontal = w > d,
    length = Math.max(w, d);
  return Array.from({ length: Math.ceil(length * 7) }, (_, i) => {
    const along = 0.1 + noise(i) * (length - 0.2),
      row = i % 4,
      z = 0.29 + row * 0.21;
    return patch(
      point(
        x + (horizontal ? along : w + 0.002),
        y + (horizontal ? d + 0.002 : along),
        z,
      ),
      horizontal ? point(0.12 + noise(i + 4) * 0.25) : point(0, 0.18),
      point(0, 0, 0.075),
      i,
      0.18 + (3 - row) * 0.055,
    );
  });
}

export function stageWear(): Shapes {
  const shapes: Shapes = Array.from({ length: 22 }, (_, i) =>
    patch(
      point(-0.5 + noise(i), -0.5 + noise(i + 9), 1.623),
      point(0.09 + noise(i + 4) * 0.1),
      point(0, 0.1 + noise(i + 5) * 0.12),
      i,
      0.22 + noise(i + 8) * 0.2,
    ),
  );
  for (let i = 0; i < 6; i++)
    shapes.push(
      patch(
        point(1 + i * 0.3, 0.06, 1.517 - i * 0.25),
        point(0.13),
        point(0, 0.38),
        i,
        0.34,
      ),
      patch(
        point(0.88 + i * 0.3, 0.02, 1.518 - i * 0.25),
        point(0.022),
        point(0, 0.34),
        i,
        0.45,
        0xb9ad91,
      ),
    );
  return shapes;
}

export function mastRust(): Shapes {
  return [0.2, 1.4, 3.8].map((z, i) => ({
    ...coalTube(
      point(0, 0, z + 0.007),
      point(0, 0, z + 0.038),
      0.166,
      0x825332,
    ),
    alpha: 0.45 + i * 0.08,
  }));
}

export function jibRust(): Shapes {
  return [0.15, 1.2, 2.4, 3.6].map((x) => ({
    ...coalTube(point(x, -0.19, 0.04), point(x, -0.205, 0.04), 0.026, 0x925c36),
    alpha: 0.65,
  }));
}

export function huntWear(tilt: number): Shapes {
  return Array.from({ length: 18 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const stain = patch(
      point(-0.38 + noise(i) * 0.76, side * 0.383, -0.3),
      point(0.025),
      point(0, -side * 0.01364, 0.15),
      i,
      0.5,
      i % 3 ? 0x8e8165 : 0x8a5635,
    );
    return { ...stain, points: stain.points.map((p) => tipPoint(p, tilt)) };
  });
}
