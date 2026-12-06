import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

type Shape = Part['shapes'][number];
export type Face = { origin: Vec3; u: [number, number]; n: [number, number] };

const SURROUND = 0xd9cfb4;
const LEADED = 0x3d4a4c;
const DOOR = 0x5a3e2a;

export const face = (
  x: number,
  y: number,
  u: [number, number],
  n: [number, number],
): Face => ({ origin: point(x, y), u, n });

export function onFace(f: Face, along: number, z: number, out = 0): Vec3 {
  return point(
    f.origin.x + f.u[0] * along + f.n[0] * out,
    f.origin.y + f.u[1] * along + f.n[1] * out,
    z,
  );
}

export function archOutline(
  f: Face,
  along: number,
  sill: number,
  width: number,
  height: number,
  out: number,
): Vec3[] {
  const r = width / 2,
    spring = sill + height - r,
    arc = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8) * Math.PI;
      return onFace(f, along + r * Math.cos(a), spring + r * Math.sin(a), out);
    });
  return [
    onFace(f, along - r, sill, out),
    onFace(f, along + r, sill, out),
    ...arc,
  ];
}

export function archWindow(
  f: Face,
  along: number,
  sill: number,
  [width, height]: number[],
): Shape[] {
  return [
    surface(
      archOutline(f, along, sill - 0.12, width + 0.36, height + 0.3, 0.02),
      SURROUND,
      'stone',
    ),
    surface(archOutline(f, along, sill, width, height, 0.04), LEADED),
    surface(
      [
        onFace(f, along - 0.03, sill, 0.05),
        onFace(f, along + 0.03, sill, 0.05),
        onFace(f, along + 0.03, sill + height - width / 2, 0.05),
        onFace(f, along - 0.03, sill + height - width / 2, 0.05),
      ],
      SURROUND,
    ),
  ];
}

export function archDoor(f: Face, along: number, [width, height]: number[]) {
  return [
    surface(
      archOutline(f, along, 0, width + 0.5, height + 0.3, 0.02),
      SURROUND,
      'stone',
    ),
    surface(
      archOutline(f, along, 0, width, height, 0.05),
      DOOR,
      'platformWood',
    ),
  ];
}

export function roundWindow(f: Face, along: number, z: number, r: number) {
  const ring = (radius: number, out: number) =>
    Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return onFace(
        f,
        along + radius * Math.cos(a),
        z + radius * Math.sin(a),
        out,
      );
    });
  return [
    surface(ring(r + 0.18, 0.02), SURROUND, 'stone'),
    surface(ring(r, 0.04), LEADED),
  ];
}

function faceRing(f: Face, z: number, radius: number, out: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return onFace(f, radius * Math.cos(a), z + radius * Math.sin(a), out);
  });
}

function clockHand(f: Face, z: number, angle: number, length: number) {
  const tip = (side: number) =>
    onFace(
      f,
      length * Math.cos(angle) + side * 0.03,
      z + length * Math.sin(angle),
      0.06,
    );
  return surface(
    [onFace(f, -0.03, z, 0.06), onFace(f, 0.03, z, 0.06), tip(1), tip(-1)],
    0x1f1f1f,
  );
}

export function clockFace(f: Face, z: number): Shape[] {
  return [
    surface(faceRing(f, z, 0.75, 0.03), 0x2a2a2a),
    surface(faceRing(f, z, 0.65, 0.045), 0xe8e4d8),
    clockHand(f, z, Math.PI / 2, 0.5),
    clockHand(f, z, Math.PI / 6, 0.35),
  ];
}
