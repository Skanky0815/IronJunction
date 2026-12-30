import { G73 } from '../shared/g9-geometry';
import { cabBase, cabBorder, compoundFloor } from './g72-cab';
import { G81_CAB_LINING_LOW, g81CabLining } from './g81-tender-lining';
import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
import { archedCabFront, CAB_GLASS_ALPHA } from './p8-cab-front';
import { tenderFallPlate } from './tender-fall-plate';
import { CAB_FLOOR, fireboxBackhead, paintedInside } from './cab-interior';
const cabBottom = G81.cabFloorZ;
const roofRear = -3.05;
const fallPlate = (hingeZ: number) =>
  g81Part(
    'fall-plate',
    tenderFallPlate({
      hinge: -2.24,
      tip: -2.78,
      hingeZ,
      tipZ: 1.27,
      half: 0.6,
    }),
  );
const backhead = () =>
  g81Part('cab-interior', [
    fireboxBackhead({
      x: -0.255,
      half: 0.8,
      bottom: G81.cabFloorZ,
      shoulder: G81.boilerZ,
      top: G81.boilerZ + 0.7,
    }),
  ]);
export function g81Cab(
  rear = -2.3,
  withBackhead = true,
  fine = false,
  wallRear = rear,
  narrow = false,
  early = false,
) {
  return [
    narrow ? compoundFloor(rear) : cabFloor(rear),
    fallPlate(early ? 1.36 : G81.cabFloorZ),
    ...[-1, 1].map((s) =>
      g81Part(`cab-side:${s}`, sideWall(s, wallRear, narrow, early)),
    ),
    g81Part('cab-front', frontWall()),
    g81Part('cab-roof', roof(early ? -2.52 : roofRear)),
    g81Part(
      'cab-lining',
      narrow
        ? [-1, 1].flatMap(cabBorder)
        : g81CabLining(undefined, wallRear + 0.1, fine),
    ),
    ...(withBackhead ? [backhead()] : []),
    g81Part('cab-rear', [
      box(wallRear, -1.3, 3.34, 0.07, 2.6, 0.18, G81.green),
    ]),
  ];
}
function sideWall(side: number, rear: number, narrow: boolean, early: boolean) {
  const left = early ? -1.77 : narrow ? -1.65 : -1.74,
    right = early ? -1.1 : narrow ? -0.99 : -1.01,
    width = early ? 0.53 : narrow ? 0.49 : 0.63;

  const y = side * 1.265 - 0.035,
    long = -0.18 - rear;
  const front = right + width,
    bottom = early ? 1.36 + G73.bodyDrop : cabBottom;
  return [
    ...paintedInside(
      [
        ...(narrow && !early
          ? cabBase(side)
          : [box(rear, y, bottom, long, 0.07, 2.5 - bottom, G81.green)]),
        box(rear, y, 3.27, long, 0.07, 0.25, G81.green),
        box(rear, y, 2.5, left - rear, 0.07, 0.77, G81.green),
        box(left + width, y, 2.5, right - left - width, 0.07, 0.77, G81.green),
        box(front, y, 2.5, -0.18 - front, 0.07, 0.77, G81.green),
      ],
      side > 0 ? 'yMin' : 'yMax',
    ),
    ...windowTrim(left, y, width, true),
    ...windowTrim(right, y, width, false),
    ...(narrow ? [2.42] : [G81_CAB_LINING_LOW - 0.045, 2.42]).map((z) =>
      box(rear + 0.03, y - 0.01, z, long - 0.05, 0.09, 0.035, G81.greenLight),
    ),
  ];
}
function windowTrim(x: number, y: number, width: number, open: boolean) {
  return [
    ...(!open
      ? [
          {
            ...box(x, y + 0.025, 2.55, width, 0.02, 0.67, G81.glass),
            alpha: CAB_GLASS_ALPHA,
          },
        ]
      : []),
    ...[x, x + width - 0.035].map((xx) =>
      box(xx, y - 0.015, 2.5, 0.035, 0.1, 0.77, G81.greenLight),
    ),
    ...[2.5, 3.235].map((z) =>
      box(x, y - 0.015, z, width, 0.1, 0.035, G81.greenLight),
    ),
  ];
}
function frontWall() {
  return archedCabFront({ ...G81, bottom: cabBottom });
}
function roof(rear: number) {
  return Array.from({ length: 20 }, (_, i) => {
    const a = -1.39 + (i * 2.78) / 20,
      b = a + 2.78 / 20;
    return [
      roofStrip(a, b, rear),
      ...[rear, -0.12].map((x) => roofEnd(x, a, b)),
    ];
  }).flat();
}
const roofHeight = (y: number) => 3.52 + 0.24 * (1 - (y / 1.39) ** 2);
function roofStrip(a: number, b: number, rear: number) {
  return surface(
    [
      point(rear, a, roofHeight(a)),
      point(-0.12, a, roofHeight(a)),
      point(-0.12, b, roofHeight(b)),
      point(rear, b, roofHeight(b)),
    ],
    G81.roof,
  );
}
function roofEnd(x: number, a: number, b: number) {
  const ps = [
    point(x, a, 3.5),
    point(x, b, 3.5),
    point(x, b, roofHeight(b)),
    point(x, a, roofHeight(a)),
  ];
  return surface(x < -1 ? [...ps].reverse() : ps, G81.roof);
}

function cabFloor(rear: number) {
  const half = 1.3;
  const floor = box(
    rear,
    -half,
    G81.cabFloorZ - 0.035,
    -0.18 - rear,
    half * 2,
    0.035,
    CAB_FLOOR,
    'platformWood',
  );
  return g81Part('cab-floor', [floor]);
}
