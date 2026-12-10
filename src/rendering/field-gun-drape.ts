import { placeAssembly, point, type Part, type Vec3 } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { FIELD_GUN as G } from './field-gun-spec';

export const DRAPE = {
  x0: G.spade - 0.25,
  x1: G.muzzle + 0.1,
  half: 1.05,
  step: 0.1,
  margin: 0.05,
  sag: 0.006,
  passes: 400,
  smoothing: 3,
};

export type Drape = { xs: number[]; ys: number[]; z: number[][] };

const axis = (from: number, to: number) =>
  Array.from(
    { length: Math.round((to - from) / DRAPE.step) + 1 },
    (_, i) => from + i * DRAPE.step,
  );

function samples(a: Vec3, b: Vec3, c: Vec3) {
  const span = Math.max(
    Math.hypot(b.x - a.x, b.y - a.y),
    Math.hypot(c.x - a.x, c.y - a.y),
  );
  const n = Math.max(1, Math.ceil(span / (DRAPE.step / 3)));
  const out: Vec3[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n - i; j++) {
      const u = i / n,
        v = j / n;
      out.push(
        point(
          a.x + (b.x - a.x) * u + (c.x - a.x) * v,
          a.y + (b.y - a.y) * u + (c.y - a.y) * v,
          a.z + (b.z - a.z) * u + (c.z - a.z) * v,
        ),
      );
    }
  return out;
}

function heights(shapes: Part['shapes'], xs: number[], ys: number[]) {
  const h = xs.map(() => ys.map(() => 0));
  const parts = [{ id: 'gun', origin: point(), shapes }];
  for (const face of assemblyFaces(placeAssembly({ id: 'gun', parts }, {})))
    for (let k = 1; k < face.points.length - 1; k++)
      for (const p of samples(
        face.points[0],
        face.points[k],
        face.points[k + 1],
      )) {
        const i = Math.round((p.x - DRAPE.x0) / DRAPE.step),
          j = Math.round((p.y + DRAPE.half) / DRAPE.step);
        if (h[i]?.[j] !== undefined)
          h[i][j] = Math.max(h[i][j], p.z + DRAPE.margin);
      }
  return h;
}

function relax(h: number[][]) {
  const z = h.map((row) => [...row]);
  const last = z.length - 1,
    edge = z[0].length - 1;
  for (let pass = 0; pass < DRAPE.passes; pass++)
    for (let i = 1; i < last; i++)
      for (let j = 1; j < edge; j++) {
        const mean =
          (z[i - 1][j] + z[i + 1][j] + z[i][j - 1] + z[i][j + 1]) / 4;
        z[i][j] = Math.max(h[i][j], mean - DRAPE.sag);
      }
  return z;
}

function neighbours(z: number[][], i: number, j: number) {
  const out: number[] = [];
  for (let di = -1; di <= 1; di++)
    for (let dj = -1; dj <= 1; dj++) {
      const v = z[i + di]?.[j + dj];
      if (v !== undefined) out.push(v);
    }
  return out;
}

function widen(h: number[][]) {
  return h.map((row, i) =>
    row.map((v, j) => {
      const near = neighbours(h, i, j);
      return Math.max(v, (Math.max(...near) + v) / 2);
    }),
  );
}

function smooth(z: number[][], floor: number[][]) {
  let out = z;
  for (let pass = 0; pass < DRAPE.smoothing; pass++)
    out = out.map((row, i) =>
      row.map((_, j) => {
        const near = neighbours(out, i, j);
        const mean = near.reduce((a, b) => a + b, 0) / near.length;
        return Math.max(floor[i][j], mean);
      }),
    );
  return out;
}

let cached: Drape | undefined;

export function gunDrape(shapes: () => Part['shapes']): Drape {
  if (cached) return cached;
  const xs = axis(DRAPE.x0, DRAPE.x1),
    ys = axis(-DRAPE.half, DRAPE.half);
  const support = widen(heights(shapes(), xs, ys));
  cached = { xs, ys, z: smooth(relax(support), support) };
  return cached;
}
