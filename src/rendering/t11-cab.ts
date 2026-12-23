import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t11CabDoor } from './t11-cab-door';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { T11, t11Part } from './t11-spec';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { paintedInside } from './cab-interior';

export function t11Cab(shadeReach?: number) {
  return [
    ...[-1, 1].map((s) => t11Part(`cab-side:${s}`, side(s))),
    ...t11CabEnds(shadeReach),
    ...[-1, 1].map(t11CabDoor),
    cabFloor(),
    t11Part(
      'cab-roof',
      t11CabRoof(T11.cabRear, T11.cabFront + 0.07, 1.39, 3.65, 0.25),
    ),
    ...cabVentilator(),
    t11Part('cab-interior', [
      box(
        -2.17,
        -0.65,
        T11.cabFloorZ,
        T11.cabFront + 2.17,
        1.3,
        T11.boilerZ + T11.boilerLift - T11.cabFloorZ,
        T11.black,
      ),
      tube(
        point(T11.cabFront - 0.5, -0.26, 2.1),
        point(T11.cabFront - 0.5, -0.26, 2.8),
        0.032,
        T11.green,
      ),
    ]),
  ];
}
function side(s: number) {
  const y = s * 1.235;
  return [
    ...paintedInside(
      sideWallSegments().map(([x, z, w, h]) =>
        box(x, y - 0.035, z, w, 0.07, h, T11.green),
      ),
      s > 0 ? 'yMin' : 'yMax',
    ),
    ...windowTrim(s, y),
    ...entryDetails(s, y),
  ];
}
function sideWallSegments() {
  const r = T11.windowRear,
    f = T11.windowFront,
    z = T11.cabFloorZ;
  const d = T11.doorFront,
    a = T11.entryTopFront;
  return [
    [T11.cabRear, z, T11.doorRear - T11.cabRear, 3.65 - z],
    [f, z, T11.cabFront - f, 3.65 - z],
    [d, z, f - d, 2.67 - z],
    [a, 2.67, r - a, 0.98],
    [r, 3.43, f - r, 0.22],
    [T11.doorRear, 3.38, a - T11.doorRear, 0.27],
  ];
}
function windowTrim(s: number, y: number) {
  const rear = T11.windowRear,
    front = T11.windowFront,
    outside = y + s * 0.043;
  return [
    {
      ...box(
        rear + 0.02,
        y - 0.022,
        2.69,
        front - rear - 0.04,
        0.044,
        0.72,
        T11.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
    ...[rear, front].map((x) =>
      tube(point(x, outside, 2.67), point(x, outside, 3.44), 0.018, T11.green),
    ),
    ...[2.67, 3.44].map((z) =>
      tube(point(rear, outside, z), point(front, outside, z), 0.018, T11.green),
    ),
  ];
}

function entryDetails(s: number, y: number) {
  return [
    ...[T11.doorRear - 0.02, T11.doorFront + 0.02].map((x) =>
      tube(
        point(x, s * 1.3, T11.cabFloorZ + 0.02),
        point(x, s * 1.3, 2.85),
        0.022,
        T11.green,
      ),
    ),
    ...[T11.doorRear - 0.02, T11.doorFront + 0.02].flatMap((x) =>
      [T11.cabFloorZ + 0.02, 2.85].map((z) =>
        tube(point(x, y, z), point(x, s * 1.3, z), 0.018, T11.green),
      ),
    ),
    ...Array.from({ length: 10 }, (_, i) =>
      tube(
        point(-4.14, y, T11.cabFloorZ + 0.1 + i * 0.16),
        point(-4.14, y + s * 0.025, T11.cabFloorZ + 0.1 + i * 0.16),
        0.012,
        T11.greenLight,
      ),
    ),
  ];
}

function cabFloor() {
  const rear = T11.cabRear + 0.07;
  return t11Part('cab-floor', [
    box(
      rear,
      -1.2,
      T11.cabFloorZ - T11.cabFloorThickness,
      T11.cabFront - rear,
      2.4,
      T11.cabFloorThickness,
      T11.black,
    ),
    ...[-1, 1].map((side) =>
      box(
        T11.doorRear,
        side > 0 ? 1.2 : -1.3,
        T11.cabFloorZ - T11.cabFloorThickness,
        T11.doorFront - T11.doorRear,
        0.1,
        T11.cabFloorThickness,
        T11.black,
      ),
    ),
  ]);
}

function cabVentilator() {
  const center = (T11.cabRear + T11.cabFront + 0.07) / 2;
  return [
    t11Part('ventilator', [
      box(center - 0.31, -0.5, 3.85, 0.62, 1.0, 0.23, T11.black),
    ]),
    t11Part(
      'ventilator-roof',
      t11CabRoof(center - 0.36, center + 0.36, 0.56, 4.08, 0.05),
    ),
  ];
}
