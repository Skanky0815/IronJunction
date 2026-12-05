import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { buildingDoor } from './building-openings';
import { SHED_ANNEX as A, annexRoofZ } from './engine-shed-annex-layout';
import { SHED_BRICK, SHED_IRON, SHED_STONE } from './engine-shed-layout';
import { shedPart, shedWindow } from './engine-shed-walls';

const brick = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
) => box(x, y, z, w, d, h, SHED_BRICK, 'hutBrick');

export function shedAnnex(): Part[] {
  return [
    shedPart('annex', [...annexPlinth(), ...annexWalls(), ...annexGables()]),
    ...annexOpenings(),
    shedPart('annex-cover', [...annexRoof(), ...annexChimney()]),
  ];
}

function annexPlinth() {
  const { from, to, inner, outer, plinth } = A;
  return [
    box(
      from - 0.05,
      outer - 0.05,
      0,
      to - from + 0.1,
      0.42,
      plinth,
      SHED_STONE,
      'platformStone',
    ),
    ...[from - 0.05, to - 0.37].map((x) =>
      box(
        x,
        outer,
        0,
        0.42,
        inner - outer,
        plinth,
        SHED_STONE,
        'platformStone',
      ),
    ),
  ];
}

function annexWalls() {
  const { from, to, inner, outer, plinth, eave, wall } = A;
  return [
    brick(from, outer, plinth, to - from, wall, eave - plinth),
    ...[from, to - wall].map((x) =>
      brick(x, outer + wall, plinth, wall, inner - outer - wall, eave - plinth),
    ),
    brick(from - 0.04, outer - 0.08, eave - 0.3, to - from + 0.08, 0.1, 0.18),
  ];
}

function annexGables() {
  const { from, to, inner, outer, eave } = A;
  return [from, to].map((x) =>
    surface(
      [
        point(x, outer, eave),
        point(x, inner, eave),
        point(x, inner, annexRoofZ(inner)),
      ],
      SHED_BRICK,
      'hutBrick',
    ),
  );
}

const ANNEX_MID = (A.inner + A.outer) / 2;

function annexOpenings(): Part[] {
  const { from, to, outer } = A;
  return [
    ...[-12.9, -7.1].map((x, i) =>
      annexOpening(
        `window:${i}`,
        point(x, outer),
        Math.PI,
        shedWindow(1.2, 1.5, 1.05),
      ),
    ),
    annexOpening(
      'window:west',
      point(from, ANNEX_MID),
      Math.PI / 2,
      shedWindow(0.9, 1.5, 1.05),
    ),
    annexOpening('door', point(to, ANNEX_MID), -Math.PI / 2, [
      ...buildingDoor().map((s) =>
        s.kind === 'box'
          ? { ...s, from: { ...s.from, z: s.from.z + 0.03 } }
          : s,
      ),
      box(-0.75, 0, 0, 1.5, 0.5, 0.2, SHED_STONE, 'platformStone'),
    ]),
  ];
}

const ANNEX_EDGE = A.outer - A.overhang;
const onRoof = (x: number, y: number, lift = 0) =>
  point(x, y, annexRoofZ(y) + lift);

function annexRoof() {
  const { from, to, inner } = A,
    a = from - 0.3,
    b = to + 0.3,
    e = ANNEX_EDGE;
  return [
    surface(
      [onRoof(a, inner), onRoof(b, inner), onRoof(b, e), onRoof(a, e)],
      0x4f514a,
      'roofingFelt',
    ),
    surface(
      [onRoof(a, e), onRoof(b, e), onRoof(b, e, -0.16), onRoof(a, e, -0.16)],
      0x5a4734,
      'hutTimber',
    ),
    ...annexBattens(),
    box(
      a,
      inner - 0.02,
      annexRoofZ(inner) - 0.02,
      b - a,
      0.08,
      0.22,
      0x5b605a,
      'platformIron',
    ),
    ...annexGutter(e),
  ];
}

function annexBattens() {
  const { from, to, inner } = A;
  return Array.from({ length: 13 }, (_, i) => {
    const x = from - 0.25 + (i * (to - from + 0.5)) / 12;
    return tube(
      onRoof(x, inner, 0.03),
      onRoof(x, ANNEX_EDGE + 0.02, 0.03),
      0.025,
      0x3d3f3a,
      'roofingFelt',
    );
  });
}

function annexGutter(edge: number) {
  const { from, to } = A,
    z = annexRoofZ(edge) - 0.06,
    pipe = (a: Vec3, b: Vec3, r: number) =>
      tube(a, b, r, 0x68746c, 'platformIron');
  return [
    pipe(
      point(from - 0.3, edge - 0.04, z),
      point(to + 0.3, edge - 0.04, z),
      0.045,
    ),
    pipe(
      point(to - 0.5, edge - 0.04, z),
      point(to - 0.5, A.outer - 0.06, z - 0.3),
      0.035,
    ),
    pipe(
      point(to - 0.5, A.outer - 0.06, z - 0.3),
      point(to - 0.5, A.outer - 0.06, 0.15),
      0.035,
    ),
  ];
}

function annexChimney() {
  const x = -13.4,
    y = ANNEX_MID + 0.2,
    base = annexRoofZ(y + 0.25) - 0.1,
    top = A.high + 1.4;
  return [
    brick(x - 0.25, y - 0.25, base, 0.5, 0.5, top - base),
    box(x - 0.31, y - 0.31, top, 0.62, 0.62, 0.1, SHED_STONE, 'platformStone'),
    box(x - 0.15, y - 0.15, top + 0.101, 0.3, 0.3, 0.01, SHED_IRON),
  ];
}

function annexOpening(
  id: string,
  origin: Vec3,
  yaw: number,
  shapes: Part['shapes'],
): Part {
  return {
    id: `engine-shed:opening:annex-${id}`,
    parent: 'engine-shed',
    origin,
    yaw,
    shapes,
  };
}
