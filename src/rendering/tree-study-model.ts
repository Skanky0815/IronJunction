import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { treeStudyBranches } from './tree-study-branches';
import { treeTrunkWidth, treeTrunkHeight } from './tree-study-trunk-profile';
export const TREE_STUDY_HEIGHT = 12.5;
export type TreeStudySpecies = 'oak' | 'maple' | 'beech' | 'birch' | 'spruce';
export type Crown = { center: Vec3; radius: Vec3; seed: number; color: number };
const LEAVES = [0x718147, 0x768849, 0x718343, 0x7c894b];
const CROWN_RINGS = 6,
  CROWN_SIDES = 12;
export function treeStudyParts(
  includeFoliage = true,
  species: TreeStudySpecies = 'oak',
  lean = false,
): Part[] {
  const crowns = speciesCrowns(species);
  return [
    {
      id: 'trunk',
      origin: point(),
      anchors: { ground: point(), crown: point(0, 0, 10.4) },
      shapes: speciesTrunk(species),
    },
    {
      id: 'branches',
      origin: point(),
      shapes: treeStudyBranches(
        crowns.map((c) => c.center),
        species,
        lean,
      ),
    },
    ...(includeFoliage ? crowns : []).map((c, i) => ({
      id: `foliage-${i + 1}`,
      origin: c.center,
      shapes: crownShapes(c),
    })),
  ];
}
export function speciesCrowns(species: TreeStudySpecies) {
  if (species === 'spruce') return spruceCrowns();
  return crownGroups().map((c) => {
    if (species === 'oak') return c;
    const wide = species === 'maple' ? 1.07 : species === 'birch' ? 0.72 : 0.88;
    const tall = species === 'maple' ? 0.91 : species === 'birch' ? 1.18 : 1.12;
    return {
      ...c,
      center: point(
        c.center.x * wide,
        c.center.y * wide,
        6 + (c.center.z - 6) * tall,
      ),
      radius: point(c.radius.x * wide, c.radius.y * wide, c.radius.z * tall),
      color: species === 'maple' ? 0x7d8b49 : 0x536b3c,
    };
  });
}
function spruceCrowns(): Crown[] {
  return Array.from({ length: 9 }, (_, level) => {
    const width = 2.3 * (1 - level / 9) + 0.25;
    return Array.from({ length: 4 }, (_, side) => {
      const angle = (side * Math.PI) / 2 + level * 0.6;
      return {
        center: point(
          Math.cos(angle) * width * 0.43,
          Math.sin(angle) * width * 0.43,
          3 + level * 1.25,
        ),
        radius: point(width * 0.65, width * 0.65, 0.6),
        seed: level * 4 + side + 1,
        color: 0x3e5a39,
      };
    });
  }).flat();
}
function speciesTrunk(species: TreeStudySpecies): Part['shapes'] {
  const width = treeTrunkWidth(species);
  const height = treeTrunkHeight(species);
  return trunkShapes().map((shape) =>
    shape.kind === 'surface'
      ? {
          ...shape,
          points: shape.points.map((p) =>
            point(p.x * width, p.y * width, p.z * height),
          ),
        }
      : shape,
  );
}
export function crownGroups(): Crown[] {
  return [
    {
      center: point(0, 0, 10.4),
      radius: point(2.15, 2.0, 2.1),
      seed: 1,
      color: LEAVES[0],
    },
    ...Array.from({ length: 6 }, (_, i) =>
      crownGroup(i, 2.05, 9.35, point(1.95, 1.8, 1.9)),
    ),
    ...Array.from({ length: 6 }, (_, i) =>
      crownGroup(i + 6, 2.7, 8.4, point(1.32, 1.4, 1.55)),
    ),
  ];
}
function crownGroup(i: number, radius: number, z: number, size: Vec3): Crown {
  const a = (i * Math.PI) / 3 + 0.38 + (i >= 6 ? 0.31 : 0);
  return {
    center: point(
      Math.cos(a) * radius,
      Math.sin(a) * radius,
      z + 0.32 * Math.sin(i * 1.7),
    ),
    radius: size,
    seed: i + 3,
    color: LEAVES[i % LEAVES.length],
  };
}
function trunkShapes(): Part['shapes'] {
  const rings = [
    { center: point(), radius: 0.38 },
    { center: point(0.065, -0.025, 1.2), radius: 0.29 },
    { center: point(0.13, -0.05, 2.4), radius: 0.23 },
    { center: point(-0.02, 0.07, 4.4), radius: 0.16 },
    { center: point(0.12, 0, 9.1), radius: 0.09 },
  ].map(({ center, radius }) => trunkRing(center, radius));
  return rings.slice(1).flatMap((ring, i) =>
    ring.map((p, j) => ({
      kind: 'surface' as const,
      points: [rings[i][j], rings[i][(j + 1) % 16], ring[(j + 1) % 16], p],
      color: 0x786146,
      material: 'timber' as const,
    })),
  );
}
function trunkRing(center: Vec3, radius: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const angle = (i * Math.PI) / 8;
    return point(
      center.x + Math.cos(angle) * radius,
      center.y + Math.sin(angle) * radius,
      center.z,
    );
  });
}
function crownShapes(c: Crown): Part['shapes'] {
  const faces: Part['shapes'] = [];
  for (let i = 0; i < CROWN_RINGS; i++)
    for (let j = 0; j < CROWN_SIDES; j++) {
      const a = leafPoint(i, j, c),
        b = leafPoint(i, j + 1, c),
        d = leafPoint(i + 1, j, c),
        e = leafPoint(i + 1, j + 1, c);
      if (i > 0)
        faces.push({ kind: 'surface', color: c.color, points: [a, d, b] });
      if (i < CROWN_RINGS - 1)
        faces.push({ kind: 'surface', color: c.color, points: [b, d, e] });
    }
  return faces;
}
function leafPoint(ring: number, column: number, c: Crown) {
  const t = (ring * Math.PI) / CROWN_RINGS,
    p = ((column % CROWN_SIDES) * Math.PI * 2) / CROWN_SIDES;
  const irregular =
    1 +
    Math.sin(t) *
      (0.045 * Math.sin(3 * p + c.seed) +
        0.03 * Math.cos(7 * p + 2 * t + c.seed) +
        0.022 * Math.sin(17 * p + c.seed) * Math.sin(11 * t + c.seed));
  return point(
    c.radius.x * Math.sin(t) * Math.cos(p) * irregular,
    c.radius.y * Math.sin(t) * Math.sin(p) * irregular,
    c.radius.z * Math.cos(t) * irregular,
  );
}
