import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import type { BulkLoad, LoadBed, PartOf } from './cargo-bed';
import { BED_DEPTH, bulkMaterial, heapHeight, heapSurface } from './cargo-bed';

const BULK_COLORS = { coal: 0x363a36, beets: 0x8e845d, gravel: 0x8b8c85 };
const PIECE_COLORS = {
  coal: [0x303531, 0x40443e, 0x51534b],
  beets: [0x9b9066, 0x817650, 0xa59a70],
  gravel: [0x92948c, 0x747b76, 0xa1a198],
};
const variation = (i: number) => {
  let n = Math.imul(i + 1, 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

export function bulkCargo(
  bed: LoadBed,
  load: BulkLoad,
  fill: number,
  part: PartOf,
) {
  const color = BULK_COLORS[load];
  const base = box(
    -bed.halfLength,
    -bed.halfWidth,
    bed.floor,
    2 * bed.halfLength,
    2 * bed.halfWidth,
    BED_DEPTH,
    color,
    bulkMaterial(load),
  );
  return [
    part(
      `cargo:${load}`,
      [base, ...heapSurface(bed, color, load), ...pieces(bed, load)].map((s) =>
        fillShape(bed, s, fill),
      ),
    ),
  ];
}

function pieces(bed: LoadBed, load: BulkLoad): Part['shapes'] {
  const shapes: Part['shapes'] = [];
  const nx = load === 'gravel' ? 52 : 30,
    ny = load === 'gravel' ? 18 : load === 'beets' ? 12 : 10;
  const ex = bed.halfLength - 0.15,
    ey = bed.halfWidth - 0.08;
  for (let ix = 0; ix < nx; ix++)
    for (let iy = 0; iy < ny; iy++) {
      const i = ix * ny + iy,
        r = variation(i);
      const x = -ex + (ix * 2 * ex) / (nx - 1),
        y = -ey + (iy * 2 * ey) / (ny - 1);
      const jitter = load === 'beets' ? [0.16, 0.1] : [0.06, 0.06];
      shapes.push(
        ...piece(
          bed,
          load,
          x + (r - 0.5) * jitter[0],
          y + (variation(i + 17) - 0.5) * jitter[1],
          i,
        ),
      );
    }
  return shapes;
}

function piece(
  bed: LoadBed,
  load: BulkLoad,
  px: number,
  py: number,
  i: number,
): Part['shapes'] {
  const beet = load === 'beets';
  const rx = load === 'gravel' ? 0.045 : 0.12,
    ry = load === 'gravel' ? 0.04 : beet ? 0.09 : 0.11;
  const color = PIECE_COLORS[load][i % 3],
    radius = Math.max(rx, ry);
  const x = bounded(px, bed.clamp.x - radius),
    y = bounded(py, bed.clamp.y - radius);
  const z = heapHeight(bed, x, y);
  const ring = pieceRing(x, y, z, rx, ry, variation(i + 41) * Math.PI);
  if (load === 'gravel') return [surface(ring, color)];
  const lift = (beet ? 0.14 : 0.045) + variation(i) * 0.025;
  const top = ring.map((p) =>
    point(x + (p.x - x) * 0.5, y + (p.y - y) * 0.5, z + lift),
  );
  return [
    surface(top, color),
    ...ring.map((p, j) =>
      surface([p, ring[(j + 1) % 6], top[(j + 1) % 6], top[j]], color),
    ),
  ];
}

function pieceRing(
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  angle: number,
) {
  return Array.from({ length: 6 }, (_, j) => {
    const c = Math.cos((j * Math.PI) / 3),
      s = Math.sin((j * Math.PI) / 3);
    return point(
      x + c * rx * Math.cos(angle) - s * ry * Math.sin(angle),
      y + c * rx * Math.sin(angle) + s * ry * Math.cos(angle),
      z,
    );
  });
}

const bounded = (value: number, limit: number) =>
  Math.min(limit, Math.max(-limit, value));

function fillShape(bed: LoadBed, shape: Part['shapes'][number], fill: number) {
  const height = (z: number) =>
    bed.floor + (z - bed.floor) * Math.max(0, Math.min(1, fill));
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

export function stackedLogs(bed: LoadBed, fill: number, part: PartOf) {
  const count = Math.ceil(Math.max(0, Math.min(1, fill)) * 12),
    end = bed.halfLength - 0.18;
  return [
    part(
      'cargo:timber',
      Array.from({ length: count }, (_, i) => {
        const row = Math.floor(i / 4),
          y = -0.78 + (i % 4) * 0.52,
          z = bed.floor + 0.24 + row * 0.43;
        return tube(
          point(-end, y, z),
          point(end, y, z),
          0.22,
          0x746044,
          'sawmillBeam',
        );
      }),
    ),
  ];
}
