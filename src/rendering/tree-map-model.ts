import { placeAssembly, point } from './modular/assembly';
import type { Part, Surface, Vec3 } from './modular/assembly';

type Shape = Part['shapes'][number];
import { speciesCrowns, treeStudyParts } from './tree-study-model';
import type { Crown, TreeStudySpecies } from './tree-study-model';
import { woodMaterial } from './tree-study-drawing';
import { taperedBranch } from './tree-study-branches';
import { treeTrunkWidth } from './tree-study-trunk-profile';

const CARDS: Record<TreeStudySpecies, number> = {
  oak: 6,
  maple: 6,
  beech: 6,
  birch: 4,
  spruce: 4,
};
const SHELL = 0.7;
const ASPECT = 0.82;
const UP = point(0, 0, 1);

const sub = (a: Vec3, b: Vec3) => point(a.x - b.x, a.y - b.y, a.z - b.z);
const add = (a: Vec3, b: Vec3, k = 1) =>
  point(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
const cross = (a: Vec3, b: Vec3) =>
  point(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const unit = (a: Vec3) => {
  const n = Math.hypot(a.x, a.y, a.z) || 1;
  return point(a.x / n, a.y / n, a.z / n);
};
const grey = (light: number) => {
  const c = Math.round(255 * Math.min(1, light));
  return (c << 16) | (c << 8) | c;
};

export function leafQuad(
  center: Vec3,
  normal: Vec3,
  size: number,
  light: number,
  spin = 0,
): Surface {
  const n = unit(normal),
    flat = Math.abs(n.z) > 0.95 ? point(1, 0, 0) : unit(cross(UP, n)),
    lift = cross(n, flat),
    c = Math.cos(spin),
    s = Math.sin(spin),
    side = add(point(flat.x * c, flat.y * c, flat.z * c), lift, s),
    up = add(point(lift.x * c, lift.y * c, lift.z * c), flat, -s),
    w = size / 2,
    h = (size * ASPECT) / 2;
  const at = (a: number, b: number) => add(add(center, side, a * w), up, b * h);
  return {
    kind: 'surface',
    points: [at(-1, 1), at(1, 1), at(1, -1), at(-1, -1)],
    uv: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    color: grey(light),
    material: 'foliage',
  };
}

function crownCards(c: Crown, middle: Vec3, count: number): Surface[] {
  return Array.from({ length: count }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / count,
      a = i * 2.399963 + c.seed,
      r = Math.sqrt(1 - z * z) * SHELL;
    const center = point(
      c.center.x + c.radius.x * r * Math.cos(a),
      c.center.y + c.radius.y * r * Math.sin(a),
      c.center.z + c.radius.z * z * SHELL,
    );
    const outward = sub(center, middle),
      size = Math.max(c.radius.x, c.radius.y) * (0.78 + (i % 3) * 0.08),
      light = 0.94 + 0.06 * ((z + 1) / 2);
    return [
      leafQuad(center, outward, size, light),
      leafQuad(
        add(center, UP, 0.15),
        add(outward, UP, 2.2),
        size,
        light + 0.06,
      ),
    ];
  }).flat();
}

export type TreeLod = 'full' | 'mid';

function crownMiddle(crowns: Crown[]) {
  return point(
    0,
    0,
    crowns.reduce((s, c) => s + c.center.z, 0) / crowns.length,
  );
}

function midCrown(c: Crown, middle: Vec3): Surface[] {
  const outward = sub(c.center, middle),
    size = Math.max(c.radius.x, c.radius.y) * 1.35;
  return [
    leafQuad(c.center, add(outward, UP, 1.2), size, 0.96, c.seed * 0.7),
    leafQuad(
      add(c.center, UP, 0.2),
      add(outward, UP, 3),
      size * 0.9,
      1,
      -c.seed,
    ),
  ];
}

function midTrunk(species: TreeStudySpecies, crowns: Crown[]): Part {
  const top = Math.min(...crowns.map((c) => c.center.z)),
    trunk: Part = {
      id: 'trunk',
      origin: point(),
      shapes: taperedBranch(
        [point(), point(0, 0, top)],
        0.3 * treeTrunkWidth(species),
        5,
      ),
    };
  return { ...trunk, shapes: woodMaterial(trunk, species) };
}

function midParts(species: TreeStudySpecies): Part[] {
  const crowns = speciesCrowns(species),
    shown =
      species === 'spruce' ? crowns.filter((_, i) => i % 2 === 0) : crowns,
    middle = crownMiddle(crowns);
  return [
    midTrunk(species, crowns),
    {
      id: 'foliage',
      origin: point(),
      shapes: shown.flatMap((c) => midCrown(c, middle)),
    },
  ];
}

export function treeMapParts(
  species: TreeStudySpecies = 'oak',
  lod: TreeLod = 'full',
): Part[] {
  if (lod === 'mid') return midParts(species);
  const crowns = speciesCrowns(species),
    middle = crownMiddle(crowns);
  return [
    ...treeStudyParts(false, species, true).map((part) => ({
      ...part,
      shapes: woodMaterial(part, species),
    })),
    {
      id: 'foliage',
      origin: point(),
      shapes: crowns.flatMap((c) => crownCards(c, middle, CARDS[species])),
    },
  ];
}

function scaled(shape: Shape, k: number): Shape {
  const at = (p: Vec3) => point(p.x * k, p.y * k, p.z * k);
  if (shape.kind === 'surface')
    return { ...shape, points: shape.points.map(at) };
  if (shape.kind === 'tube')
    return {
      ...shape,
      from: at(shape.from),
      to: at(shape.to),
      radius: shape.radius * k,
    };
  return { ...shape, from: at(shape.from), size: at(shape.size) };
}

export function placedTreeMap(
  yaw: number,
  species: TreeStudySpecies = 'oak',
  scale = 1,
  lod: TreeLod = 'full',
) {
  return placeAssembly(
    {
      id: `tree-map:${species}`,
      parts: [
        { id: 'root', origin: point(), yaw, shapes: [] },
        ...treeMapParts(species, lod).map((p) => ({
          ...p,
          origin: point(
            p.origin.x * scale,
            p.origin.y * scale,
            p.origin.z * scale,
          ),
          parent: 'root',
          shapes: p.shapes.map((s) => scaled(s, scale)),
        })),
      ],
    },
    {},
  );
}
