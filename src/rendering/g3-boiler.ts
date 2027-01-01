import { ruhrBand } from './p1-lining';
import { fireboxBackhead } from './cab-interior';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3, G3_TOP, g3Part } from './g3-spec';
import { sidePrism, uprightRevolve } from './g3-shapes';
import { g3Smokebox } from './g3-smokebox';

const CROWN = G3_TOP - G3.fireboxHalf;
const RINGS = [G3.fireboxFront + 0.04, 2.2, 3.25, 4.3, G3.smokeboxRear - 0.04];
export const G3_SAND_LID_Z = G3_TOP + 0.21;

export function g3Boiler(railDistance = G3.boilerRadius + 0.1, g41 = false) {
  return [
    g3Part('boiler', barrel()),
    g3Part('boiler-bands', bands(g41)),
    g3Part('firebox', firebox()),
    g3Part('firebox-rivets', [-1, 1].flatMap(rivets)),
    g3Part('backhead', [backhead()]),
    g3Part('ashpan', ashpan()),
    ...g3Smokebox(),
    g3Part('steam-dome', dome()),
    g3Part(
      'sand-box',
      g41
        ? [box(G3.sandX - 0.35, -0.34, G3_TOP - 0.1, 0.7, 0.68, 0.31, G3.green)]
        : sandBox(),
    ),
    g3Part('sand-lid', sandLid(g41)),
    g3Part('safety-valve', safetyValve()),
    g3Part(
      'boiler-handrails',
      [-1, 1].flatMap((s) => handrail(s, railDistance)),
    ),
    g3Part('feed-pipes', [-1, 1].flatMap(feedPipe)),
  ];
}

function barrel() {
  return [
    tube(
      point(G3.fireboxFront, 0, G3.boilerZ),
      point(G3.smokeboxRear, 0, G3.boilerZ),
      G3.boilerRadius,
      G3.green,
    ),
  ];
}

function bands(lined: boolean) {
  if (lined)
    return RINGS.flatMap((x) =>
      ruhrBand(
        (u) => point(u, 0, G3.boilerZ),
        Math.max(G3.fireboxFront + 0.06, Math.min(x, G3.smokeboxRear - 0.054)),
        G3.boilerRadius + 0.014,
      ),
    );
  return RINGS.map((x) =>
    tube(
      point(x, 0, G3.boilerZ),
      point(x + 0.035, 0, G3.boilerZ),
      G3.boilerRadius + 0.012,
      G3.lining,
    ),
  );
}

function firebox() {
  const half = G3.fireboxHalf,
    from = G3.backhead,
    length = G3.fireboxFront - from;
  return [
    box(from, -half, G3.deckZ, length, half * 2, CROWN - G3.deckZ, G3.green),
    tube(
      point(from, 0, CROWN),
      point(G3.fireboxFront, 0, CROWN),
      half,
      G3.green,
    ),
    tube(
      point(G3.fireboxFront - 0.02, 0, G3.boilerZ),
      point(G3.fireboxFront + 0.05, 0, G3.boilerZ),
      G3.boilerRadius + 0.03,
      G3.green,
    ),
  ];
}

function rivets(s: number) {
  const y = s * (G3.fireboxHalf + 0.004);
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => {
      const x = G3.cabFront + 0.14 + i * 0.22,
        z = G3.deckZ + 0.2 + j * 0.22;
      return tube(
        point(x, y, z),
        point(x, y + s * 0.016, z),
        0.014,
        G3.greenLight,
      );
    }),
  ).flat();
}

function backhead() {
  return fireboxBackhead({
    x: G3.backhead - 0.005,
    half: G3.fireboxHalf,
    bottom: G3.deckZ,
    shoulder: CROWN,
    top: G3_TOP,
  });
}

function ashpan() {
  return sidePrism(
    [
      [G3.cabFront, G3.deckZ],
      [0.38, 0.69],
      [G3.fireboxFront, 0.51],
      [G3.fireboxFront, G3.deckZ],
    ],
    0.46,
    -0.46,
    G3.black,
  );
}

function dome() {
  const x = G3.domeX;
  return [
    ...uprightRevolve(
      x,
      0,
      [
        [G3_TOP - 0.1, 0.47],
        [G3_TOP + 0.02, 0.47],
        [G3_TOP + 0.04, 0.42],
        [G3_TOP + 0.58, 0.42],
        [G3_TOP + 0.68, 0.39],
        [G3_TOP + 0.76, 0.32],
        [G3_TOP + 0.81, 0.2],
        [G3_TOP + 0.83, 0],
      ],
      G3.green,
    ),
    tube(
      point(x, 0, G3_TOP + 0.82),
      point(x, 0, G3_TOP + 0.92),
      0.035,
      G3.brass,
    ),
  ];
}

function sandBox() {
  return uprightRevolve(
    G3.sandX,
    0,
    [
      [G3_TOP - 0.08, 0.38],
      [G3_TOP + 0.02, 0.38],
      [G3_TOP + 0.04, 0.33],
      [G3_SAND_LID_Z, 0.33],
    ],
    G3.green,
  );
}

function sandLid(square: boolean) {
  const x = G3.sandX,
    z = G3_SAND_LID_Z;
  return [
    square
      ? box(x - 0.37, -0.36, z, 0.74, 0.72, 0.04, G3.green)
      : tube(point(x, 0, z), point(x, 0, z + 0.04), 0.36, G3.green),
    tube(point(x, 0, z + 0.04), point(x, 0, z + 0.1), 0.06, G3.brass),
  ];
}

function safetyValve() {
  const x = G3.cabFront + 0.35,
    z = G3_TOP;
  return [-0.12, 0.12].map((y) =>
    tube(point(x, y, z - 0.05), point(x, y, z + 0.38), 0.045, G3.brass),
  );
}

function handrail(s: number, distance: number) {
  const y = s * distance,
    z = G3.boilerZ + 0.42,
    from = G3.cabFront + 0.1,
    to = G3.smokeboxFront - 0.12;
  return [
    tube(point(from, y, z), point(to, y, z), 0.022, G3.greenLight),
    ...[from + 0.3, 2.0, 3.4, to - 0.2].map((x) =>
      tube(
        point(x, y, z),
        point(
          x,
          s * Math.min(distance - 0.09, G3.boilerRadius - 0.04),
          z - 0.06,
        ),
        0.014,
        G3.black,
      ),
    ),
  ];
}

function feedPipe(s: number) {
  const y = s * (G3.boilerRadius + 0.02),
    z = G3.boilerZ - 0.05;
  return [
    tube(point(G3.cabFront, y, z + 0.2), point(1.2, y, z), 0.025, G3.copper),
    tube(point(1.2, y, z), point(3.8, y, z), 0.025, G3.copper),
    tube(point(3.8, y, z), point(4.1, s * 0.6, z + 0.28), 0.025, G3.copper),
    tube(
      point(4.08, s * 0.62, z + 0.25),
      point(4.14, s * 0.58, z + 0.31),
      0.05,
      G3.brass,
    ),
  ];
}
