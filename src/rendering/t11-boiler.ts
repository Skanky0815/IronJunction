import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { t11SmokeboxDoor } from './t11-smokebox-door';

export function t11Boiler() {
  return boilerParts().map((part) => ({
    ...part,
    origin: point(part.origin.x, part.origin.y, part.origin.z + T11.boilerLift),
  }));
}
function boilerParts() {
  return [
    boilerBody(),
    smokebox(),
    t11Part('smokebox-door', t11SmokeboxDoor()),
    t11Part('chimney', chimney()),
    t11Part('steam-dome', dome()),
    sandBox(),
    t11Part(
      'safety-valves',
      [-1.67, -1.38].map((x) =>
        tube(point(x, 0, 3.08), point(x, 0, 3.67), 0.048, T11.green),
      ),
      point(T11.whistleShiftX),
    ),
  ];
}
function chimney() {
  return [
    tube(point(4.0, 0, 3.0), point(4.0, 0, 3.23), 0.27, T11.black),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(
        point(4, 0, 3.2 + i * 0.115),
        point(4, 0, 3.315 + i * 0.115),
        0.15 + i * 0.009,
        T11.black,
      ),
    ),
    tube(point(4, 0, 4.12), point(4, 0, 4.19), 0.23, T11.black),
    tube(point(4, 0, 4.191), point(4, 0, 4.2), 0.176, T11.black),
  ];
}
function dome() {
  return [
    tube(point(2.03, 0, 3.08), point(2.03, 0, 3.69), 0.33, T11.green),
    ...Array.from({ length: 5 }, (_, i) =>
      tube(
        point(2.03, 0, 3.68 + i * 0.025),
        point(2.03, 0, 3.705 + i * 0.025),
        0.33 * Math.sqrt(1 - (i / 5) ** 2),
        T11.green,
      ),
    ),
    tube(point(2.03, 0, 3.8), point(2.03, 0, 3.87), 0.04, T11.black),
  ];
}

function boilerBody() {
  return t11Part('boiler', [
    ...boilerShell(),
    ...[-0.43, 1.1, 2.99].map((x) =>
      tube(
        point(x, 0, T11.boilerZ),
        point(x + 0.035, 0, T11.boilerZ),
        T11.boilerRadius + 0.019,
        T11.greenLight,
      ),
    ),
    ...[-1, 1].map((s) =>
      tube(
        point(T11.cabFront + 0.07, s * 0.61, 2.93),
        point(3.35, s * 0.61, 2.93),
        0.022,
        T11.green,
      ),
    ),
  ]);
}

function smokebox() {
  return t11Part('smokebox', [
    tube(
      point(T11.smokeboxFootRearX + 0.06, 0, T11.boilerZ),
      point(4.5, 0, T11.boilerZ),
      T11.boilerRadius,
      T11.black,
    ),
    box(
      T11.smokeboxFootRearX,
      -0.48,
      1.45 - T11.boilerLift,
      T11.smokeboxFootFrontX - T11.smokeboxFootRearX,
      0.96,
      0.48 + T11.boilerLift,
      T11.black,
    ),
  ]);
}

function sandBox() {
  return t11Part(
    'sand-box',
    [
      box(-0.38, -0.31, 3.1, 0.61, 0.62, 0.43, T11.green),
      box(-0.33, -0.26, 3.531, 0.51, 0.52, 0.004, 0x30352b),
    ],
    point(T11.sandBoxShiftX),
  );
}

function boilerShell() {
  return [
    [-2.17, T11.cabFront, T11.black],
    [T11.cabFront, T11.smokeboxFootRearX + 0.08, T11.green],
  ].map(([a, b, color]) =>
    tube(
      point(a, 0, T11.boilerZ),
      point(b, 0, T11.boilerZ),
      T11.boilerRadius,
      color,
    ),
  );
}
