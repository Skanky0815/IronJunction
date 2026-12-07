import { T11_WATER_INLET } from '../shared/t11-geometry';
import { tiltT11Part } from './t11-hinge';
import { t11Opening } from './t11-motion';
import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

const halfLength = 0.25,
  halfWidth = 0.22;
export const t11WaterLidPosition = (side: number) =>
  point(T11_WATER_INLET.x, side * T11_WATER_INLET.y, T11_WATER_INLET.z);
export function t11WaterLid(side: number, opening = 0) {
  const p = t11WaterLidPosition(side);
  const part = t11Part(
    `hatch:water:${side}`,
    [
      ...roundedDeck(0, 0.025, T11.green).map((s) => ({
        ...s,
        points: s.points.map((q) => point(q.x, q.y + side * halfWidth, q.z)),
      })),
      tube(
        point(-0.07, side * halfWidth, 0.05),
        point(0.07, side * halfWidth, 0.05),
        0.015,
        T11.green,
      ),
    ],
    point(p.x, side * 0.77, T11.tankTopZ + 0.08),
  );
  return tiltT11Part(part, 'x', side * t11Opening(opening) * Math.PI * 0.56);
}
export function t11WaterNeck(side: number) {
  const p = t11WaterLidPosition(side);
  return t11Part(
    `water-neck:${side}`,
    [
      ...roundedDeck(0.04, 0.08, T11.green),
      ...roundedDeck(0.079, 0.081, T11.black).map((s) => ({
        ...s,
        points: s.points.map((q) => point(q.x * 0.88, q.y * 0.8, q.z)),
      })),
    ],
    point(p.x, p.y, T11.tankTopZ),
  );
}
function roundedDeck(bottomZ: number, topZ: number, color: number) {
  const bottom = footprint(bottomZ);
  const top = bottom.map((p) => ({ ...p, z: topZ }));
  return [
    surface([...bottom].reverse(), color),
    surface(top, color),
    ...bottom.map((p, i) => {
      const next = (i + 1) % bottom.length;
      return surface([p, bottom[next], top[next], top[i]], color);
    }),
  ];
}
export function t11WaterAnchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((side) => {
      const p = t11WaterLidPosition(side),
        name = side > 0 ? 'right' : 'left';
      return [
        [`water:${name}`, p],
        [`hatch:water:${name}`, point(p.x, side * 0.77, p.z - 0.025)],
      ];
    }),
  );
}

function footprint(z: number) {
  const radius = 0.055;
  return Array.from({ length: 4 }, (_, i) => {
    const x = (i === 0 || i === 3 ? 1 : -1) * (halfLength - radius);
    const y = (i < 2 ? 1 : -1) * (halfWidth - radius);
    return Array.from({ length: 7 }, (_, j) => {
      const a = (i * Math.PI) / 2 + (j * Math.PI) / 12;
      return point(x + radius * Math.cos(a), y + radius * Math.sin(a), z);
    });
  }).flat();
}
