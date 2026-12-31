import { variation, rockOf } from './bulk-surface';
import { logJitter, logRadius, roundLog } from './round-log';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import type { BulkLoad, LoadBed, PartOf } from './cargo-bed';
import { BED_DEPTH, bulkMaterial, heapHeight, heapSurface } from './cargo-bed';

type BulkStyle = {
  pieces: number[];
  grid: [number, number];
  size: [number, number];
  lift: number;
  jitter: [number, number];
};
const beets: BulkStyle = {
  pieces: [0x9b9066, 0x817650, 0xa59a70],
  grid: [23, 9],
  size: [0.12, 0.09],
  lift: 0.14,
  jitter: [0.29, 0.235],
};
export function bulkCargo(
  bed: LoadBed,
  load: BulkLoad,
  fill: number,
  part: PartOf,
) {
  const { color } = rockOf(load);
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
      [
        base,
        ...heapSurface(bed, load),
        ...(load === 'beets' ? pieces(bed, beets) : []),
      ].map((s) => fillShape(bed, s, fill)),
    ),
  ];
}

function pieces(bed: LoadBed, style: BulkStyle): Part['shapes'] {
  const [nx, ny] = style.grid;
  const ex = bed.halfLength - 0.15,
    ey = bed.halfWidth - 0.08;
  const shapes: Part['shapes'] = [];
  for (let ix = 0; ix < nx; ix++)
    for (let iy = 0; iy < ny; iy++) {
      const i = ix * ny + iy;
      const x = -ex + (ix * 2 * ex) / (nx - 1),
        y = -ey + (iy * 2 * ey) / (ny - 1);
      shapes.push(
        ...piece(
          bed,
          style,
          x + (variation(i) - 0.5) * style.jitter[0],
          y + (variation(i + 17) - 0.5) * style.jitter[1],
          i,
        ),
      );
    }
  return shapes;
}

function piece(
  bed: LoadBed,
  style: BulkStyle,
  px: number,
  py: number,
  i: number,
): Part['shapes'] {
  const [rx, ry] = style.size;
  const color = style.pieces[i % style.pieces.length],
    radius = Math.max(rx, ry);
  const x = bounded(px, bed.clamp.x - radius),
    y = bounded(py, bed.clamp.y - radius);
  const z = heapHeight(bed, x, y);
  const ring = pieceRing(x, y, z, rx, ry, variation(i + 41) * Math.PI);

  const lift = style.lift + variation(i) * 0.025;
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

const LOG_SPACING = 0.52;
const LOG_NEST = 0.4;

function nestedSlots(count: number) {
  const slots: { y: number; row: number }[] = [];
  for (let row = 0; slots.length < count; row++) {
    const n = row % 2 ? 3 : 4;
    for (let k = 0; k < n && slots.length < count; k++)
      slots.push({ y: (k - (n - 1) / 2) * LOG_SPACING, row });
  }
  return slots;
}

export function stackedLogs(bed: LoadBed, fill: number, part: PartOf) {
  const count = Math.ceil(Math.max(0, Math.min(1, fill)) * 11),
    end = bed.halfLength - 0.18;
  return [
    part(
      'cargo:timber',
      nestedSlots(count).flatMap(({ y, row }, i) =>
        roundLog(
          -end + 0.12 * (1 + logJitter(i, 1)),
          end - 0.12 * (1 + logJitter(i, 2)),
          y + 0.015 * logJitter(i, 3),
          bed.floor + 0.24 + row * LOG_NEST + 0.008 * logJitter(i, 4),
          logRadius(0.22, i),
          0.07 * logJitter(i, 5),
        ),
      ),
    ),
  ];
}
