import { point, type Vec3 } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { FIELD_GUN as G } from './field-gun-spec';
import { fieldGunAxle, fieldGunWheel } from './field-gun-wheels';
import {
  fieldGunBarrel,
  fieldGunShield,
  fieldGunTrail,
} from './field-gun-body';
import { gunDrape, type Drape } from './field-gun-drape';

const FLOOR = 0.02;

const gunShapes = () => [
  ...fieldGunWheel(-1),
  ...fieldGunWheel(1),
  ...fieldGunAxle(),
  ...fieldGunShield(),
  ...fieldGunBarrel(),
  ...fieldGunTrail(),
];

const at = (d: Drape, i: number, j: number) =>
  point(d.xs[i], d.ys[j], Math.max(FLOOR, d.z[i][j]));

function cell(d: Drape, i: number, j: number) {
  const c = [
    at(d, i, j),
    at(d, i + 1, j),
    at(d, i + 1, j + 1),
    at(d, i, j + 1),
  ];
  if (c.every((p) => p.z <= FLOOR + 0.01)) return [];
  return [
    surface([c[0], c[1], c[2]], G.canvas),
    surface([c[0], c[2], c[3]], G.canvas),
  ];
}

export function fieldGunCover() {
  const d = gunDrape(gunShapes);
  return [
    ...d.xs
      .slice(1)
      .flatMap((_, i) => d.ys.slice(1).flatMap((__, j) => cell(d, i, j))),
    ...ropes(d),
  ];
}

const STAKE_EDGE = 1.27;

function rope(d: Drape, x: number) {
  const i = d.xs.findIndex((v) => v >= x);
  const line: Vec3[] = d.ys.map((_, j) => {
    const p = at(d, i, j);
    return { ...p, z: p.z + 0.015 };
  });
  const first = line.findIndex((p) => p.z > FLOOR + 0.03),
    last = line.findLastIndex((p) => p.z > FLOOR + 0.03);
  if (first < 0) return [];
  return [
    point(line[first].x, -STAKE_EDGE, FLOOR),
    ...line.slice(first, last + 1),
    point(line[last].x, STAKE_EDGE, FLOOR),
  ];
}

function ropes(d: Drape) {
  return [-2.4, -0.6, 0.6, 1.5].flatMap((x) => {
    const path = rope(d, x);
    return path.slice(1).map((p, k) => tube(path[k], p, 0.013, G.rope));
  });
}
