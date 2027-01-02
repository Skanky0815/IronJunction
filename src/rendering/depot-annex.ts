import { brick, depotPart, depotShell } from './depot-masonry';
import { greenDoor, header, type DoorStyle } from './depot-openings';
import { point, type Part } from './modular/assembly';
import { box, frontFace, surface, tube } from './platform-primitives';

const porch = -0.61;
const house = {
  halfWidth: 5.8,
  halfDepth: 2.6,
  eave: 4.04,
  rise: 0.96,
  chimneyX: -2.3,
  porch,
};
const sides = [-1, 1];
const shutter = 0x284735;
const wood = 'platformGreenWood';

function barredWindow(x: number, side: number) {
  return depotPart(
    'window:' + side + ':' + x,
    [
      frontFace(-0.355, 0, 0, 0.71, 0.025, 1.02, 0x453731),
      frontFace(-0.295, 0, 0.06, 0.59, 0.04, 0.9, 0x596266, 'windowGlass'),
      box(-0.41, 0, -0.065, 0.82, 0.21, 0.075, brick, 'hutBrick'),
      ...[-0.14, 0.14].map((u) =>
        box(u, 0.045, 0.04, 0.038, 0.055, 0.92, 0x282f29),
      ),
      ...[0.34, 0.65].map((z) =>
        box(-0.32, 0.045, z, 0.64, 0.055, 0.038, 0x282f29),
      ),
    ],
    point(x, side * 2.61, 1.24),
    side === 1 ? 0 : Math.PI,
  );
}

function vents(side: number) {
  const axes =
    side === 1 ? [-3.79, 1.44, 3.04, 4.64] : [-4.48, -2.24, 0, 2.24, 4.48];
  return depotPart(
    'vents:' + side,
    axes.flatMap((x) =>
      sides.flatMap((s) => [
        frontFace(x + s * 0.19 - 0.085, 0, 0, 0.17, 0.02, 0.53, 0x3c2923),
        frontFace(x + s * 0.19 - 0.06, 0, 0.04, 0.12, 0.025, 0.48, 0x241e1b),
      ]),
    ),
    point(0, side * 2.61, 2.97),
    side === 1 ? 0 : Math.PI,
  );
}

function crossRoof(s: number) {
  const tip = point(0, 4.12, 4.96);
  const end = point(1.63 * s, 4.12, 4.14);
  const join = point(1.63 * s, 2.33, 4.14);
  const peak = point(0, 0.1, 4.96);
  return [
    surface([tip, end, join, peak], 0x586062, 'stationSlate'),
    surface(
      [tip, end, point(end.x, end.y, 4.01), point(0, 4.12, 4.83)],
      0x503b2e,
      'hutTimber',
    ),
    tube(end, join, 0.063, 0x88877b, 'platformIron'),
    tube(
      point(0, 3.92, 4.83),
      point(1.42 * s, 3.92, 4.09),
      0.065,
      0x503b2e,
      'hutTimber',
    ),
  ];
}

function porchGable() {
  return surface(
    [
      point(-1.22, 3.63, 4.04),
      point(1.22, 3.63, 4.04),
      point(1.22, 3.63, 4.346),
      point(0, 3.63, 4.96),
      point(-1.22, 3.63, 4.346),
    ],
    brick,
    'hutBrick',
  );
}

function porchSides() {
  return sides.map((s) =>
    surface(
      [
        point(s * 1.22, 3.63, 4.04),
        point(s * 1.22, 3.63, 4.346),
        point(s * 1.22, 1.75, 4.346),
        point(s * 1.22, 2.6, 4.04),
      ],
      brick,
      'hutBrick',
    ),
  );
}

function entranceBay() {
  return depotPart(
    'entrance-bay',
    [
      box(-1.22, 2.6, 0.04, 2.44, 1.03, 4, brick, 'hutBrick'),
      porchGable(),
      ...porchSides(),
      box(-1.26, 2.6, 2.89, 2.52, 1.09, 0.095, brick, 'hutBrick'),
      ...sides.flatMap(crossRoof),
    ],
    point(porch),
  );
}

function atticHatch() {
  return depotPart(
    'hatch',
    [
      box(-0.47, 0, 0, 0.94, 0.06, 1.39, 0x3c2c24),
      box(-0.42, 0.06, 0.045, 0.84, 0.053, 1.29, shutter, wood),
      ...[0.24, 1.11].map((z) =>
        box(-0.43, 0.114, z, 0.62, 0.035, 0.053, 0x27302c),
      ),
      ...header(0.9, 1.32),
    ],
    point(porch, 3.63, 3.02),
  );
}

function door(x: number, w: number, style: DoorStyle, y = 2.61) {
  return depotPart(
    'door:' + x,
    [
      ...greenDoor(w, 2.17, style),
      box(
        -w / 2 - 0.08,
        -0.01,
        -0.09,
        w + 0.16,
        0.33,
        0.09,
        0x877b68,
        'platformStone',
      ),
    ],
    point(x, y, 0.13),
  );
}

export function depotAnnex(): Part[] {
  return [
    ...depotShell(house),
    ...[-5.03, -3.79, -2.55].map((x) => door(x, 0.8, 'glazed')),
    entranceBay(),
    atticHatch(),
    door(porch, 1.02, 'plain', 3.64),
    door(3.04, 1.59, 'store'),
    barredWindow(1.44, 1),
    barredWindow(4.64, 1),
    ...[-4.48, -2.24, 0, 2.24, 4.48].map((x) => barredWindow(x, -1)),
    ...sides.map(vents),
  ];
}
