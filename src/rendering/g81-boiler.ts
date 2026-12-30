import { stripeLayers } from './prussian-stripe';
import { g81SandLids, G81_SAND_BOXES } from './g81-sand-lids';
import { g81RightTank } from './g81-right-tank';
import { g81FireboxUnderbody } from './g81-firebox-underbody';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';

const CAB_WALL = -0.25;

function cabBackhead() {
  return [
    g81Part('boiler-backhead', [
      tube(
        point(-0.8, 0, G81.boilerZ),
        point(CAB_WALL, 0, G81.boilerZ),
        G81.boilerRadius,
        G81.black,
      ),
    ]),
    g81Part('firebox', [
      box(CAB_WALL, -0.68, 1.68, 0.9 - CAB_WALL, 1.36, 0.65, G81.green),
      box(-0.95, -0.68, 1.68, 0.95 + CAB_WALL, 1.36, 0.65, G81.black),
    ]),
  ];
}
export function g81Boiler(sand = 0, offset = 0) {
  return [
    boilerBody(offset),
    g81Part('firebox-underbody', g81FireboxUnderbody(), 'engine', point(-0.25)),
    g81Part('cab-right-tank', g81RightTank()),
    ...cabBackhead(),
    g81Part('smokebox', [
      tube(
        point(6.74, 0, G81.boilerZ),
        point(7.98, 0, G81.boilerZ),
        G81.boilerRadius,
        G81.black,
      ),
      box(6.85, -0.34, 1.53, 1.1, 0.68, 0.64, G81.black),
      box(7.89, -0.54, 1.17, 0.09, 1.08, 1.33, G81.black),
      ...[-1, 1].flatMap(saddleWing),
    ]),
    g81Part('smokebox-door', smokeboxDoor()),
    g81Part('chimney', chimney()),
    g81Part('steam-dome', dome(3.35, 0.38)),
    ...G81_SAND_BOXES.map((x, i) => g81Part(`sand-box:${i}`, sandBox(x))),
    ...g81SandLids(sand),
    g81Part('boiler-pipes', boilerPipes()),
    g81Part('boiler-lining', boilerLining(offset)),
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
    tube(point(7.34, 0, 4.049), point(7.34, 0, 4.055), 0.18, G81.black),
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
function saddleWing(side: number) {
  const [rear, front] = [6.85, 7.3],
    top = (x: number) => point(x, side * 0.5, 2.0),
    foot = (x: number) => point(x, side * 1.0, G81.deckZ + 0.07),
    inner = (x: number) => point(x, side * 0.5, G81.deckZ + 0.07);
  return [
    surface([top(rear), top(front), foot(front), foot(rear)], G81.black),
    ...[rear, front].map((x) =>
      surface([top(x), foot(x), inner(x)], G81.black),
    ),
  ];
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
      G81.black,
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
      point(0.1, side * 0.86, 2.3),
      point(5.8, side * 0.86, 2.3),
      0.028,
      G81.green,
    ),
  ]);
}

function boilerBody(offset: number) {
  return g81Part('boiler', [
    tube(
      point(CAB_WALL + offset, 0, G81.boilerZ),
      point(6.75, 0, G81.boilerZ),
      G81.boilerRadius,
      G81.green,
    ),
    ...[-1, 1].map((s) =>
      tube(
        point(-0.3 + offset, s * 0.77, 3.0),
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
  return [
    [2.05, G81.axles[1]],
    [4.7, G81.axles[2]],
  ].flatMap(([x, axle]) => {
    const drop = axle + G81.radius + 0.1,
      y = side * 0.96;
    return [
      [point(x, side * 0.35, 3.51), point(x + 0.16, y, 2.05)],
      [point(x + 0.16, y, 2.05), point(drop, y, 1.45)],
      [point(drop, y, 1.45), point(drop, y, 0.35)],
      [point(drop, y, 0.35), point(drop - 0.12, side * 0.75, 0.15)],
    ].map(([a, b]) => tube(a, b, 0.024, G81.green));
  });
}

function boilerLining(offset: number) {
  return [-0.1 + offset, 1.6, 3.3, 5, 6.45].flatMap((x) =>
    stripeLayers.map(({ offset, width, color }) =>
      tube(
        point(x + offset, 0, G81.boilerZ),
        point(x + offset + width, 0, G81.boilerZ),
        G81.boilerRadius + 0.018,
        color,
      ),
    ),
  );
}
