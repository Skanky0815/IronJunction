import { G81_CAB_LINING_LOW, g81CabLining } from './g81-tender-lining';
import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
import { archedCabFront, CAB_GLASS_ALPHA } from './p8-cab-front';
import { tenderFallPlate } from './tender-fall-plate';
const cabBottom = G81.cabFloorZ;
const roofRear = -3.05;
export function g81Cab() {
  return [
    g81Part('cab-floor', [
      box(-2.3, -1.3, G81.cabFloorZ - 0.035, 2.12, 2.6, 0.035, G81.black),
    ]),
    g81Part(
      'fall-plate',
      tenderFallPlate({
        hinge: -2.24,
        tip: -2.78,
        hingeZ: G81.cabFloorZ,
        tipZ: 1.27,
        half: 0.6,
      }),
    ),
    ...[-1, 1].map((s) => g81Part(`cab-side:${s}`, sideWall(s))),
    g81Part('cab-front', frontWall()),
    g81Part('cab-roof', roof()),
    g81Part('cab-lining', g81CabLining()),
    g81Part('cab-interior', [
      box(-0.4, -0.6, G81.cabFloorZ, 0.3, 1.2, 2.59 - G81.cabFloorZ, G81.black),
    ]),
    g81Part('cab-rear', [box(-2.3, -1.3, 3.34, 0.07, 2.6, 0.18, G81.green)]),
  ];
}
function sideWall(side: number) {
  const y = side * 1.265 - 0.035;
  return [
    box(-2.3, y, cabBottom, 2.12, 0.07, 2.5 - cabBottom, G81.green),
    box(-2.3, y, 3.27, 2.12, 0.07, 0.25, G81.green),
    box(-2.3, y, 2.5, 0.56, 0.07, 0.77, G81.green),
    box(-1.11, y, 2.5, 0.1, 0.07, 0.77, G81.green),
    box(-0.38, y, 2.5, 0.2, 0.07, 0.77, G81.green),
    ...windowTrim(-1.74, y, 0.63, true),
    ...windowTrim(-1.01, y, 0.63, false),
    ...[G81_CAB_LINING_LOW - 0.045, 2.42].map((z) =>
      box(-2.27, y - 0.01, z, 2.07, 0.09, 0.035, G81.greenLight),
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
function roof() {
  return Array.from({ length: 20 }, (_, i) => {
    const a = -1.39 + (i * 2.78) / 20,
      b = a + 2.78 / 20;
    return [roofStrip(a, b), ...[roofRear, -0.12].map((x) => roofEnd(x, a, b))];
  }).flat();
}
const roofHeight = (y: number) => 3.52 + 0.24 * (1 - (y / 1.39) ** 2);
function roofStrip(a: number, b: number) {
  return surface(
    [
      point(roofRear, a, roofHeight(a)),
      point(-0.12, a, roofHeight(a)),
      point(-0.12, b, roofHeight(b)),
      point(roofRear, b, roofHeight(b)),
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
