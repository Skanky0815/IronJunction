import { fireboxBackhead } from './cab-interior';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { S9, s9Part } from './s9-spec';

const FIREBOX_REAR = -0.65;
const FIREBOX_HALF = 0.84;
const REAR_RADIUS = 0.9;
const FIREBOX_CROWN = S9.boilerZ + REAR_RADIUS - FIREBOX_HALF;
const TOP = S9.boilerZ + S9.boilerRadius;
export const S9_SAND_LID_Z = TOP + 0.28;
const SMOKEBOX_RADIUS = S9.boilerRadius + 0.025;
const RINGS = [1.6, 2.7, 3.85, 5.0, 6.1, S9.smokeboxRear - 0.04];
const barrelRadius = (x: number) =>
  REAR_RADIUS +
  (S9.boilerRadius - REAR_RADIUS) *
    Math.max(0, Math.min(1, (x - RINGS[0]) / (RINGS[3] - RINGS[0])));
const FIREBOX_SKIRT = 1.55;
const ASHPAN_BOTTOM = 0.2;

export function s9Boiler() {
  return [
    s9Part('boiler', barrel()),
    s9Part('firebox', firebox()),
    s9Part('firebox-skirt', fireboxSkirt()),
    s9Part('backhead', [backhead()]),
    s9Part('firebox-rivets', [-1, 1].flatMap(rivets)),
    s9Part('ashpan', ashpan()),
    s9Part('smokebox', smokebox()),
    s9Part('smokebox-door', door()),
    s9Part('chimney', chimney()),
    s9Part('steam-dome', dome(S9.domeX)),
    s9Part('sand-box', sandBox()),
    s9Part('sand-lid', sandLid()),
    s9Part('boiler-bands', bands()),
    s9Part('boiler-handrails', handrails()),
    s9Part('safety-valves', valves()),
  ];
}

function barrel() {
  const z = S9.boilerZ;
  return [
    tube(
      point(S9.fireboxFront, 0, z),
      point(RINGS[0], 0, z),
      REAR_RADIUS,
      S9.green,
    ),
    ...revolve(
      RINGS[0],
      z,
      [0, 1].map((t): [number, number] => {
        const dx = t * (RINGS[3] - RINGS[0]);
        return [dx, barrelRadius(RINGS[0] + dx)];
      }),
      S9.green,
    ),
    tube(
      point(RINGS[3], 0, z),
      point(S9.smokeboxRear, 0, z),
      S9.boilerRadius,
      S9.green,
    ),
  ];
}

function firebox() {
  return [
    ...fireboxShell(S9.cabFront, S9.fireboxFront, FIREBOX_SKIRT, S9.green),
    ...fireboxShell(FIREBOX_REAR, S9.cabFront, S9.cabFloorZ, S9.black),
    tube(
      point(S9.fireboxFront - 0.02, 0, S9.boilerZ),
      point(S9.fireboxFront + 0.06, 0, S9.boilerZ),
      REAR_RADIUS + 0.03,
      S9.green,
    ),
  ];
}

function fireboxShell(from: number, to: number, bottom: number, color: number) {
  return [
    box(
      from,
      -FIREBOX_HALF,
      bottom,
      to - from,
      FIREBOX_HALF * 2,
      FIREBOX_CROWN - bottom,
      color,
    ),
    tube(
      point(from, 0, FIREBOX_CROWN),
      point(to, 0, FIREBOX_CROWN),
      FIREBOX_HALF,
      color,
    ),
  ];
}

function backhead() {
  return fireboxBackhead({
    x: FIREBOX_REAR - 0.005,
    half: FIREBOX_HALF,
    bottom: S9.cabFloorZ,
    shoulder: FIREBOX_CROWN,
    top: FIREBOX_CROWN + FIREBOX_HALF,
  });
}

function fireboxSkirt() {
  return prism(
    [
      [1.71, S9.deckZ],
      [1.45, 0.94],
      [-0.51, 1.36],
      [-0.76, 1.66],
      [-0.76, S9.deckZ],
    ],
    FIREBOX_HALF,
    S9.green,
  );
}

function prism(profile: [number, number][], half: number, color: number) {
  const face = (y: number) => profile.map(([x, z]) => point(x, y, z));
  const left = face(-half),
    right = face(half);
  return [
    surface([...left].reverse(), color),
    surface(right, color),
    ...left.map((p, i) => {
      const j = (i + 1) % left.length;
      return surface([p, left[j], right[j], right[i]], color);
    }),
  ];
}

function rivets(s: number) {
  const y = s * (FIREBOX_HALF + 0.004);
  return Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      const x = S9.cabFront + 0.12 + i * 0.28,
        z = FIREBOX_SKIRT + 0.12 + j * 0.2;
      return tube(
        point(x, y, z),
        point(x, y + s * 0.016, z),
        0.014,
        S9.greenLight,
      );
    }),
  ).flat();
}

function ashpan() {
  return prism(
    [
      [1.45, 0.94],
      [1.4, ASHPAN_BOTTOM],
      [-0.08, ASHPAN_BOTTOM],
      [-0.51, 1.36],
    ],
    FIREBOX_HALF - 0.04,
    S9.black,
  );
}

function smokebox() {
  return [
    tube(
      point(S9.smokeboxRear, 0, S9.boilerZ),
      point(S9.smokeboxFront, 0, S9.boilerZ),
      SMOKEBOX_RADIUS,
      S9.black,
    ),
    box(
      S9.smokeboxRear + 0.35,
      -0.55,
      1.3,
      1.6,
      1.1,
      S9.boilerZ - 1.5,
      S9.black,
    ),
  ];
}

const DOOR_TIP = 0.5;
const DOOR_PROFILE: [number, number][] = [
  [0.06, 0.74],
  [0.12, 0.74],
  [DOOR_TIP, 0.08],
  [DOOR_TIP, 0],
];

function door() {
  const x = S9.smokeboxFront,
    z = S9.boilerZ;
  return [
    tube(point(x, 0, z), point(x + 0.06, 0, z), 0.79, S9.black),
    ...Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      const p = (dx: number) =>
        point(x + dx, Math.cos(a) * 0.76, z + Math.sin(a) * 0.76);
      return tube(p(0.06), p(0.08), 0.013, S9.black);
    }),
    ...revolve(x, z, DOOR_PROFILE),
    ...handwheel(x + DOOR_TIP, z),
    ...[2.3, 3.05].map((h) =>
      box(x + 0.05, 0.5, h, 0.12, 0.17, 0.045, S9.black),
    ),
  ];
}

function handwheel(x: number, z: number) {
  const wheel = x + 0.04,
    r = 0.17,
    rim = Array.from({ length: 17 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      return point(wheel, Math.cos(a) * r, z + Math.sin(a) * r);
    });
  return [
    tube(point(x - 0.02, 0, z), point(wheel + 0.03, 0, z), 0.035, S9.black),
    ...rim.slice(1).map((p, i) => tube(rim[i], p, 0.018, S9.black)),
    ...[0, 1].map((i) => {
      const a = (i * Math.PI) / 2;
      const c = r * Math.cos(a),
        d = r * Math.sin(a);
      return tube(
        point(wheel, -c, z - d),
        point(wheel, c, z + d),
        0.012,
        S9.black,
      );
    }),
  ];
}

function revolve(
  x: number,
  z: number,
  profile: [number, number][],
  color = S9.black,
) {
  const ring = (dx: number, r: number) =>
    Array.from({ length: 25 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return point(x + dx, Math.cos(a) * r, z + Math.sin(a) * r);
    });
  const rings = profile.map(([dx, r]) => ring(dx, r));
  return rings.slice(1).flatMap((outer, k) =>
    outer.slice(1).map((_, i) => {
      const inner = rings[k];
      return surface([inner[i], inner[i + 1], outer[i + 1], outer[i]], color);
    }),
  );
}

function chimney() {
  const x = S9.chimneyX,
    crown = S9.boilerZ + SMOKEBOX_RADIUS,
    base = crown + 0.08,
    rim = 4.42;
  return [
    tube(point(x, 0, crown - 0.12), point(x, 0, base), 0.32, S9.black),
    ...Array.from({ length: 4 }, (_, i) =>
      tube(
        point(x, 0, base + ((rim - base) * i) / 4),
        point(x, 0, base + ((rim - base) * (i + 1)) / 4),
        0.2 + i * 0.012,
        S9.black,
      ),
    ),
    tube(point(x, 0, rim), point(x, 0, rim + 0.08), 0.26, S9.copper),
    tube(point(x, 0, rim + 0.08), point(x, 0, rim + 0.11), 0.245, S9.black),
  ];
}

function dome(x: number) {
  return [
    tube(point(x, 0, TOP - 0.12), point(x, 0, TOP + 0.33), 0.38, S9.green),
    ...Array.from({ length: 6 }, (_, i) =>
      tube(
        point(x, 0, TOP + 0.33 + i * 0.032),
        point(x, 0, TOP + 0.362 + i * 0.032),
        0.38 * Math.sqrt(1 - (i / 6) ** 2),
        S9.green,
      ),
    ),
  ];
}

function sandBox() {
  const x = S9.sandX;
  return [box(x - 0.3, -0.3, TOP - 0.1, 0.6, 0.6, 0.38, S9.green)];
}

function sandLid() {
  const x = S9.sandX;
  return [
    box(x - 0.34, -0.34, S9_SAND_LID_Z, 0.68, 0.68, 0.04, S9.green),
    box(x - 0.2, -0.2, S9_SAND_LID_Z + 0.04, 0.4, 0.4, 0.05, S9.green),
  ];
}

function bands() {
  return RINGS.map((x) =>
    tube(
      point(x, 0, S9.boilerZ),
      point(x + 0.035, 0, S9.boilerZ),
      barrelRadius(x + 0.035) + 0.012,
      S9.lining,
    ),
  );
}

function handrails() {
  return [-1, 1].flatMap((s) => {
    const start = point(S9.cabFront + 0.3, s * 0.86, 3.12),
      bend = point(S9.smokeboxFront - 0.1, s * 0.86, 3.12);
    const path =
      s > 0
        ? [start, ...handrailBend(s, bend)]
        : [start, bend, point(bend.x + 0.05, s * 0.72, bend.z)];
    return path.slice(1).map((p, i) => tube(path[i], p, 0.023, S9.black));
  });
}

function handrailBend(s: number, a: ReturnType<typeof point>) {
  const b = point(a.x + 0.7, s * 0.95, a.z),
    c = point(S9.front - 0.05, s * 1.12, 2.6),
    d = point(S9.front - 0.05, s * 1.12, S9.bufferZ + 0.14);
  return Array.from({ length: 17 }, (_, i) => {
    const t = i / 16,
      u = 1 - t;
    const mix = (k: 'x' | 'y' | 'z') =>
      u ** 3 * a[k] +
      3 * u * u * t * b[k] +
      3 * u * t * t * c[k] +
      t ** 3 * d[k];
    return point(mix('x'), mix('y'), mix('z'));
  });
}

function valves() {
  return [-0.14, 0.14].map((y) =>
    tube(
      point(0.55, y, FIREBOX_CROWN + FIREBOX_HALF - 0.05),
      point(0.55, y, 3.78),
      0.05,
      S9.brass,
    ),
  );
}
