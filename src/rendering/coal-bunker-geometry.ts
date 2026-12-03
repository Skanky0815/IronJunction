import { point } from './modular/assembly';
import type {
  Box,
  Tube,
  Surface,
  Vec3,
  MaterialKind,
} from './modular/assembly';
export const coalBox = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color: number,
  material?: MaterialKind,
): Box => ({
  material,
  kind: 'box',
  from: point(x, y, z),
  size: point(w, d, h),
  color,
});
export const coalTube = (
  from: Vec3,
  to: Vec3,
  radius: number,
  color: number,
  material?: MaterialKind,
): Tube => ({ material, kind: 'tube', from, to, radius, color });
export function tipPoint(p: Vec3, tilt: number) {
  return point(
    p.x * Math.cos(tilt) + p.z * Math.sin(tilt),
    p.y,
    -p.x * Math.sin(tilt) + p.z * Math.cos(tilt),
  );
}
export function coalPile(
  x: number,
  y: number,
  w: number,
  d: number,
  height: number,
): Surface[] {
  if (height <= 0) return [];
  const shapes: Surface[] = [];
  const top = pileTop(x, y, w, d, height);
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 14; j++) {
      const a = top(i, j),
        b = top(i + 1, j),
        c = top(i + 1, j + 1),
        e = top(i, j + 1);
      shapes.push(...pileCell(a, b, c, e));
      if (i === 0) shapes.push(pileSide(e, a));
      if (i === 19) shapes.push(pileSide(b, c));
      if (j === 0) shapes.push(pileSide(a, b));
      if (j === 13) shapes.push(pileSide(c, e));
    }
  return shapes;
}
export function huntSurfaces(tilt: number, loaded: boolean): Surface[] {
  const p = (x: number, y: number, z: number) => tipPoint(point(x, y, z), tilt);
  const corners = [
    p(-0.45, -0.35, -0.65),
    p(0.45, -0.35, -0.65),
    p(0.45, 0.35, -0.65),
    p(-0.45, 0.35, -0.65),
  ];
  const rim = [
    p(-0.55, -0.4, -0.1),
    p(0.55, -0.4, -0.1),
    p(0.55, 0.4, -0.1),
    p(-0.55, 0.4, -0.1),
  ];
  const shapes: Surface[] = [
    { kind: 'surface', points: corners, color: 0x4d5650 },
  ];
  for (let i = 0; i < 4; i++)
    shapes.push({
      kind: 'surface',
      points: [corners[i], corners[(i + 1) % 4], rim[(i + 1) % 4], rim[i]],
      color: i % 2 ? 0x627064 : 0x536257,
      material: 'iron',
    });
  if (loaded) shapes.push(huntCoal(p));
  return shapes;
}

function pileTop(x: number, y: number, w: number, d: number, height: number) {
  return (i: number, j: number) => {
    const u = i / 20,
      v = j / 14;
    const rim = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
    const shoulder = 1 - Math.pow(1 - rim, 1.6);
    const uneven =
      0.96 + 0.025 * Math.sin(u * 7 + v * 3) + 0.015 * Math.cos(v * 8 - u * 2);
    return point(
      x + u * w,
      y + v * d,
      0.18 + height * (0.07 + 0.78 * shoulder * uneven),
    );
  };
}

function pileCell(a: Vec3, b: Vec3, c: Vec3, e: Vec3): Surface[] {
  return [
    {
      kind: 'surface',
      points: [a, b, c],
      color: 0x303632,
      material: 'coal',
    },
    {
      kind: 'surface',
      points: [a, c, e],
      color: 0x303632,
      material: 'coal',
    },
  ];
}
function pileSide(a: Vec3, b: Vec3): Surface {
  return {
    kind: 'surface',
    points: [a, b, point(b.x, b.y, 0.18), point(a.x, a.y, 0.18)],
    color: 0x303632,
    material: 'coal',
  };
}

function huntCoal(p: (x: number, y: number, z: number) => Vec3): Surface {
  return {
    kind: 'surface',
    points: [
      p(-0.43, -0.31, -0.2),
      p(0.43, -0.31, -0.2),
      p(0.43, 0.31, -0.2),
      p(-0.43, 0.31, -0.2),
    ],
    color: 0x232b27,
    material: 'coal',
  };
}

export function huntWheels(tilt: number): Tube[] {
  const wheels: Tube[] = [];
  for (const x of [-0.32, 0.32])
    for (const y of [-0.38, 0.38])
      wheels.push(
        coalTube(
          tipPoint(point(x, y - 0.04, -0.74), tilt),
          tipPoint(point(x, y + 0.04, -0.74), tilt),
          0.1,
          0x353d36,
        ),
      );
  return wheels;
}
