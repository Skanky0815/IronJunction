import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { cargoBed, loadHeight } from './omk-load-bed';
import { OMK, omkPart } from './omk-geometry';

type Load = 'empty' | 'coal' | 'beets' | 'gravel';
type CargoLoad = Load | 'timber';
const cargoColors = {
  coal: [0x303531, 0x40443e, 0x51534b],
  beets: [0x9b9066, 0x817650, 0xa59a70],
  gravel: [0x92948c, 0x747b76, 0xa1a198],
};
const variation = (i: number) => {
  let n = Math.imul(i + 1, 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
export function omkCargo(load: CargoLoad, fill = 1) {
  if (load === 'empty') return [];
  if (load === 'timber') return timberCargo(fill);
  const color =
    load === 'coal' ? 0x363a36 : load === 'beets' ? 0x8e845d : 0x8b8c85;
  return [
    omkPart(
      `cargo:${load}`,
      [
        box(
          -3.23,
          -1.12,
          1.33,
          6.46,
          2.24,
          0.34,
          color,
          load === 'coal'
            ? 'coal'
            : load === 'gravel'
              ? 'quarryBallast'
              : undefined,
        ),
        ...cargoBed(color, load),
        ...cargoCells(load),
      ].map((s) => fillShape(s, fill)),
    ),
  ];
}
function cargoCells(load: Exclude<Load, 'empty'>): Part['shapes'] {
  const shapes: Part['shapes'] = [];
  const nx = load === 'gravel' ? 52 : 30,
    ny = load === 'gravel' ? 18 : load === 'beets' ? 12 : 10;
  for (let ix = 0; ix < nx; ix++)
    for (let iy = 0; iy < ny; iy++) {
      const i = ix * ny + iy,
        r = variation(i);
      const x = -3.08 + (ix * 6.16) / (nx - 1),
        y = -1.04 + (iy * 2.08) / (ny - 1);
      shapes.push(
        ...cargoPiece(
          load,
          x + (r - 0.5) * (load === 'beets' ? 0.16 : 0.06),
          y + (variation(i + 17) - 0.5) * (load === 'beets' ? 0.1 : 0.06),
          i,
        ),
      );
    }
  return shapes;
}
function cargoPiece(
  load: Exclude<Load, 'empty'>,
  x: number,
  y: number,
  i: number,
): Part['shapes'] {
  const beet = load === 'beets';
  const rx = load === 'gravel' ? 0.045 : 0.12,
    ry = load === 'gravel' ? 0.04 : beet ? 0.09 : 0.11;
  const color = cargoColors[load][i % 3],
    radius = Math.max(rx, ry);
  [x, y] = cargoCenter(x, y, radius);
  const z = loadHeight(x, y);
  const ring = cargoRing(x, y, z, rx, ry, variation(i + 41) * Math.PI);
  if (load === 'gravel') return [surface(ring, color)];
  const top = ring.map((p) =>
    point(
      x + (p.x - x) * 0.5,
      y + (p.y - y) * 0.5,
      z + (beet ? 0.14 : 0.045) + variation(i) * 0.025,
    ),
  );
  return [
    surface(top, color),
    ...ring.map((p, j) =>
      surface([p, ring[(j + 1) % 6], top[(j + 1) % 6], top[j]], color),
    ),
  ];
}

function cargoRing(
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  angle: number,
) {
  return Array.from({ length: 6 }, (_, j) =>
    point(
      x +
        Math.cos((j * Math.PI) / 3) * rx * Math.cos(angle) -
        Math.sin((j * Math.PI) / 3) * ry * Math.sin(angle),
      y +
        Math.cos((j * Math.PI) / 3) * rx * Math.sin(angle) +
        Math.sin((j * Math.PI) / 3) * ry * Math.cos(angle),
      z,
    ),
  );
}

const boundedCenter = (value: number, limit: number) =>
  Math.min(limit, Math.max(-limit, value));

function fillShape(shape: Part['shapes'][number], fill: number) {
  const height = (z: number) =>
    1.33 + (z - 1.33) * Math.max(0, Math.min(1, fill));
  if (shape.kind === 'surface')
    return {
      ...shape,
      points: shape.points.map((p) => point(p.x, p.y, height(p.z))),
    };
  if (shape.kind !== 'box') return shape;
  return {
    ...shape,
    from: point(shape.from.x, shape.from.y, height(shape.from.z)),
    size: point(shape.size.x, shape.size.y, shape.size.z * fill),
  };
}

function timberCargo(fill: number) {
  const count = Math.ceil(Math.max(0, Math.min(1, fill)) * 12);
  return [
    omkPart(
      'cargo:timber',
      Array.from({ length: count }, (_, i) => {
        const row = Math.floor(i / 4),
          y = -0.78 + (i % 4) * 0.52;
        return tube(
          point(-3.05, y, 1.57 + row * 0.43),
          point(3.05, y, 1.57 + row * 0.43),
          0.22,
          0x746044,
          'sawmillBeam',
        );
      }),
    ),
  ];
}

function cargoCenter(x: number, y: number, radius: number) {
  return [
    boundedCenter(x, OMK.bodyLength / 2 - 0.16 - radius),
    boundedCenter(y, OMK.innerWidth / 2 - 0.12 - radius),
  ] as const;
}
