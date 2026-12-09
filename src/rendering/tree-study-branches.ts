import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import type { TreeStudySpecies } from './tree-study-model';
import { treeTrunkWidth, treeTrunkHeight } from './tree-study-trunk-profile';

const mix = (a: Vec3, b: Vec3, t: number) =>
  point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
const unit = (p: Vec3) => {
  const length = Math.hypot(p.x, p.y, p.z);
  return point(p.x / length, p.y / length, p.z / length);
};
const cross = (a: Vec3, b: Vec3) =>
  point(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export function branchCurve(a: Vec3, bend: Vec3, tip: Vec3) {
  return Array.from({ length: 5 }, (_, i) => {
    const t = i / 4;
    return mix(mix(a, bend, t), mix(bend, tip, t), t);
  });
}
function pathRings(path: Vec3[], radius: number, sides: number) {
  return path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)];
    const axis = unit(point(b.x - a.x, b.y - a.y, b.z - a.z));
    const u = unit(
      cross(axis, Math.abs(axis.z) < 0.9 ? point(0, 0, 1) : point(0, 1, 0)),
    );
    return branchRing(
      p,
      u,
      cross(axis, u),
      radius * (1 - (0.88 * i) / (path.length - 1)),
      sides,
    );
  });
}
export function taperedBranch(
  path: Vec3[],
  radius: number,
  sides = 8,
): Part['shapes'] {
  const rings = pathRings(path, radius, sides);
  return rings.slice(1).flatMap((ring, i) =>
    ring.map((p, j) => ({
      kind: 'surface' as const,
      color: 0x6b5940,
      points: [
        rings[i][j],
        rings[i][(j + 1) % sides],
        ring[(j + 1) % sides],
        p,
      ],
    })),
  );
}
function branchRing(
  center: Vec3,
  u: Vec3,
  v: Vec3,
  radius: number,
  sides: number,
) {
  return Array.from({ length: sides }, (_, i) => {
    const a = (i * 2 * Math.PI) / sides,
      c = Math.cos(a) * radius,
      s = Math.sin(a) * radius;
    return point(
      center.x + u.x * c + v.x * s,
      center.y + u.y * c + v.y * s,
      center.z + u.z * c + v.z * s,
    );
  });
}
function trunkAt(z: number, species: TreeStudySpecies) {
  const height = treeTrunkHeight(species);
  const width = treeTrunkWidth(species);
  const t = Math.max(0, Math.min(1, (z / height - 4.4) / 4.7));
  return point((-0.02 + 0.14 * t) * width, (0.07 - 0.07 * t) * width, z);
}
export function treeStudyBranches(
  targets: Vec3[],
  species: TreeStudySpecies,
  lean = false,
) {
  if (species === 'spruce')
    return targets.flatMap((tip, i) =>
      lean ? leanSpruceBranch(tip, i) : spruceBranch(tip, i),
    );
  return targets
    .slice(1, 7)
    .flatMap((tip, i) =>
      lean
        ? leanBranch(tip, targets[i + 7], i, species)
        : broadleafBranch(tip, targets[i + 7], i, species),
    );
}

const LEAN_SIDES = 5;
const thin = (path: Vec3[]) => [path[0], path[2], path[4]];

function leanBranch(
  tip: Vec3,
  outer: Vec3,
  i: number,
  species: TreeStudySpecies,
) {
  const start = trunkAt(4.5 + i * 0.43, species),
    bend = point(tip.x * 0.45, tip.y * 0.45, start.z + 0.65),
    path = branchCurve(start, bend, tip),
    radius = species === 'birch' ? 0.045 : 0.09 - i * 0.005,
    fork = branchCurve(path[2], mix(path[2], outer, 0.55), outer);
  return [
    ...taperedBranch(thin(path), radius, LEAN_SIDES),
    ...taperedBranch(thin(fork), radius * 0.45, LEAN_SIDES),
  ];
}
function broadleafBranch(
  tip: Vec3,
  outer: Vec3,
  i: number,
  species: TreeStudySpecies,
) {
  const slender = species === 'birch';
  const start = trunkAt(4.5 + i * 0.43, species);
  const bend = point(tip.x * 0.45, tip.y * 0.45, start.z + 0.65);
  const path = branchCurve(start, bend, tip);
  const radius = slender ? 0.045 : 0.09 - i * 0.005;
  const shapes = taperedBranch(path, radius);
  const fork = branchCurve(path[2], mix(path[2], outer, 0.55), outer);
  shapes.push(...taperedBranch(fork, radius * 0.45));
  shapes.push(...branchTwigs(path, fork, tip, radius, slender));
  return shapes;
}
function branchTwigs(
  path: Vec3[],
  fork: Vec3[],
  tip: Vec3,
  radius: number,
  slender: boolean,
) {
  const shapes: Part['shapes'] = [];
  for (let j = 0; j < 2; j++) {
    const a = Math.atan2(tip.y, tip.x) + (j ? 0.8 : -0.75);
    const origin = j ? fork[2] : path[3];
    const end = point(
      origin.x + Math.cos(a) * 0.85,
      origin.y + Math.sin(a) * 0.85,
      origin.z + (slender ? -0.35 : 0.65),
    );
    shapes.push(
      ...taperedBranch(
        branchCurve(origin, point(end.x, end.y, origin.z + 0.7), end),
        radius * 0.22,
      ),
    );
  }
  return shapes;
}
function leanSpruceBranch(tip: Vec3, i: number) {
  if (i % 2) return [];
  const start = trunkAt(tip.z + 0.25, 'spruce'),
    end = point(tip.x * 1.65, tip.y * 1.65, tip.z - 0.15),
    bend = point(tip.x * 0.7, tip.y * 0.7, tip.z - 0.4);
  return taperedBranch(
    thin(branchCurve(start, bend, end)),
    Math.max(0.014, 0.05 - i * 0.0008),
    4,
  );
}
function spruceBranch(tip: Vec3, i: number) {
  const start = trunkAt(tip.z + 0.25, 'spruce');
  const end = point(tip.x * 1.65, tip.y * 1.65, tip.z - 0.15);
  const bend = point(tip.x * 0.7, tip.y * 0.7, tip.z - 0.4);
  const path = branchCurve(start, bend, end);
  const radius = Math.max(0.014, 0.05 - i * 0.0008);
  const shapes = taperedBranch(path, radius);
  const a = Math.atan2(tip.y, tip.x);
  for (const side of [-1, 1]) {
    const origin = path[side < 0 ? 2 : 3];
    const span = Math.hypot(tip.x, tip.y) * 0.3;
    const end = point(
      origin.x + Math.cos(a + side * 0.9) * span,
      origin.y + Math.sin(a + side * 0.9) * span,
      origin.z - 0.25,
    );
    shapes.push(
      ...taperedBranch([origin, mix(origin, end, 0.55), end], radius * 0.3),
    );
  }
  return shapes;
}
