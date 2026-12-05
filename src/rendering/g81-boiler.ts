import { g81SandLids, G81_SAND_BOXES } from './g81-sand-lids';
import { g81RightTank } from './g81-right-tank';
import { g81FireboxUnderbody } from './g81-firebox-underbody';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export function g81Boiler(sand = 0) {
  return [
    boilerBody(),
    g81Part('firebox-underbody', g81FireboxUnderbody(), 'engine', point(-0.25)),
    g81Part('cab-right-tank', g81RightTank()),
    g81Part('firebox', [box(-0.6, -0.68, 1.68, 1.5, 1.36, 0.65, G81.green)]),
    g81Part('smokebox', [
      tube(
        point(6.74, 0, G81.boilerZ),
        point(7.98, 0, G81.boilerZ),
        G81.boilerRadius,
        G81.black,
      ),
      box(6.85, -0.34, 1.53, 1.1, 0.68, 0.64, G81.black),
      box(7.89, -0.54, 1.17, 0.09, 1.08, 1.33, G81.black),
      ...smokeboxDoor(),
    ]),
    g81Part('chimney', chimney()),
    g81Part('steam-dome', dome(3.35, 0.38)),
    ...G81_SAND_BOXES.map((x, i) => g81Part(`sand-box:${i}`, sandBox(x))),
    ...g81SandLids(sand),
    g81Part('boiler-pipes', boilerPipes()),
    g81Part('boiler-lining', boilerLining()),
  ];
}
function chimney() {
  return [
    tube(point(7.34, 0, 3.29), point(7.34, 0, 3.43), 0.29, G81.black),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(
        point(7.34, 0, 3.39 + i * 0.071),
        point(7.34, 0, 3.461 + i * 0.071),
        0.19 + i * 0.002,
        G81.black,
      ),
    ),
    tube(point(7.34, 0, 3.96), point(7.34, 0, 4.05), 0.24, G81.black),
    tube(point(7.34, 0, 4.049), point(7.34, 0, 4.055), 0.18, 0x151b16),
  ];
}
function dome(x: number, r: number) {
  return [
    tube(point(x, 0, 3.31), point(x, 0, 3.8), r, G81.green),
    ...Array.from({ length: 6 }, (_, i) =>
      tube(
        point(x, 0, 3.8 + i * 0.025),
        point(x, 0, 3.825 + i * 0.025),
        r * Math.sqrt(1 - (i / 6) ** 2),
        G81.green,
      ),
    ),
  ];
}
function sandBox(x: number) {
  return [box(x - 0.36, -0.36, 3.27, 0.72, 0.72, 0.49, G81.green)];
}
function smokeboxDoor() {
  return [
    tube(
      point(7.98, 0, G81.boilerZ),
      point(8.04, 0, G81.boilerZ),
      0.76,
      G81.black,
    ),
    tube(
      point(8.04, 0, G81.boilerZ),
      point(8.08, 0, G81.boilerZ),
      0.66,
      0x42483d,
    ),
    ...doorRivets(),
    tube(
      point(8.08, 0, G81.boilerZ),
      point(8.17, 0, G81.boilerZ),
      0.045,
      G81.black,
    ),
    tube(
      point(8.17, -0.14, G81.boilerZ),
      point(8.17, 0.14, G81.boilerZ),
      0.02,
      G81.steel,
    ),
    ...[2.2, 2.9].map((z) => box(8.06, 0.53, z, 0.06, 0.2, 0.05, G81.black)),
  ];
}
function boilerPipes() {
  return [-1, 1].flatMap((side) => [
    ...sandPipes(side),
    tube(
      point(6.9, side * 0.44, 2.05),
      point(6.9, side * 1.05, 1.49),
      0.065,
      G81.black,
    ),
    tube(
      point(6.9, side * 1.05, 1.49),
      point(6.8, side * 1.1, 1.49),
      0.065,
      G81.black,
    ),
    tube(
      point(0.1, side * 0.86, 2.3),
      point(5.8, side * 0.86, 2.3),
      0.028,
      G81.green,
    ),
  ]);
}

function boilerBody() {
  return g81Part('boiler', [
    tube(
      point(-0.45, 0, G81.boilerZ),
      point(6.75, 0, G81.boilerZ),
      G81.boilerRadius,
      G81.green,
    ),
    ...[-0.1, 1.6, 3.3, 5.0, 6.45].map((x) =>
      tube(
        point(x, 0, G81.boilerZ),
        point(x + 0.035, 0, G81.boilerZ),
        G81.boilerRadius + 0.018,
        G81.greenLight,
      ),
    ),
    ...[-1, 1].map((s) =>
      tube(
        point(-0.3, s * 0.77, 3.0),
        point(7.6, s * 0.77, 3.0),
        0.022,
        G81.green,
      ),
    ),
  ]);
}

function doorRivets() {
  return Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return tube(
      point(8.045, 0.73 * Math.cos(a), G81.boilerZ + 0.73 * Math.sin(a)),
      point(8.065, 0.73 * Math.cos(a), G81.boilerZ + 0.73 * Math.sin(a)),
      0.014,
      G81.steel,
    );
  });
}

function sandPipes(side: number) {
  return [2.05, 4.7].flatMap((x) => [
    tube(
      point(x, side * 0.35, 3.51),
      point(x + 0.16, side * 0.96, 2.05),
      0.025,
      G81.green,
    ),
    tube(
      point(x + 0.16, side * 0.96, 2.05),
      point(x + 0.42, side * 0.75, 0.55),
      0.024,
      G81.green,
    ),
  ]);
}

function boilerLining() {
  return [-0.1, 1.6, 3.3, 5.0, 6.45].map((x) =>
    tube(
      point(x + 0.012, 0, G81.boilerZ),
      point(x + 0.024, 0, G81.boilerZ),
      G81.boilerRadius + 0.021,
      G81.lining,
    ),
  );
}
