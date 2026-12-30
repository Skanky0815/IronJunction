import { borsigFrame } from './t20-frame';
import { erfurtFrame } from './t16-model';
import { hagansFrame } from './t15-model';
import { t14Frame } from './t14-frame';
import { t10Frame } from './t10-model';
import { t8Frame } from './t8-model';
import { t7Frame } from './t7-model';
import { wittfeldFrame } from './t6-model';
import { wannseeDeck, wannseeFrame } from './t52-model';
import { berlinFrame } from './t51-model';
import { mainzChassis } from './t92-chassis';
import { cityLayouts, cityExtension, type CityKey } from './t11-layout';
import { t11FrameCheek } from './t11-frame-cheek';
import { t11FrontApron, t11FrontBox } from './t11-front-apron';
import { t11RunningBoards } from './t11-running-boards';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonCoupling } from './goods-wagon-coupling';
import { T11, t11Part } from './t11-spec';

export function t11Frame(key: CityKey = 't11') {
  if (key === 't20') return borsigFrame(bufferBeam, steps);
  if (key === 't16') return erfurtFrame(bufferBeam, steps);
  if (key === 't15') return hagansFrame(bufferBeam, steps);
  if (key === 't14' || key === 't141')
    return t14Frame(bufferBeam, steps, key === 't141');
  if (key === 't10') return t10Frame(bufferBeam, steps);
  if (key === 't8') return t8Frame(bufferBeam, steps);
  if (key === 't7') return t7Frame(bufferBeam, steps);
  if (key === 't6')
    return [
      ...wittfeldFrame(),
      t11Part('rail-guards', railGuards(0.72)),
      ...[-1, 1].map(bufferBeam),
      ...[-1, 1].map((s) => t11Part('steps:' + s, steps(s))),
    ];
  if (key === 't51' || key === 't52') return berlinChassis(key);
  return standardChassis(key);
}
function standardChassis(key: CityKey) {
  const low = key === 't92' || key === 't91';
  const front = low ? T11.frameFront - 0.2 : T11.smokeboxFootFrontX;
  const flat = key === 't12' || low;
  return [
    t11Part('frame', frameMembers(flat)),
    t11FrontApron(flat, front),
    ...frontBoxParts(low, front),
    t11Part('rail-guards', railGuards()),
    ...t11RunningBoards(flat, front),
    ...[-1, 1].map(bufferBeam),
    ...[-1, 1].map((s) => t11Part(`steps:${s}`, steps(s))),
    rearCabBox(key === 't92' ? -4.03 : -3.6),
    ...reservoirs(key),
  ];
}
function berlinDeck() {
  const front = 3.88;
  return [
    t11Part('front-apron', [
      box(
        front,
        -1.27,
        1.18,
        T11.frameFront + 0.08 - front,
        2.54,
        0.025,
        T11.black,
      ),
      box(front - 0.03, -1.27, 1.18, 0.03, 2.54, 0.22, T11.black),
    ]),
    ...t11RunningBoards(false, front, true),
  ];
}
function berlinChassis(key: 't51' | 't52') {
  return [
    key === 't52' ? wannseeFrame() : berlinFrame(),
    ...(key === 't52' ? wannseeDeck() : berlinDeck()),
    t11Part('rail-guards', railGuards()),
    ...[-1, 1].map(bufferBeam),
    ...[-1, 1].map((s) => t11Part('steps:' + s, steps(s))),
    t11Part('rear-cab-box', [
      box(-4.945, -1.29, 0.9, 0.83, 2.58, 0.46, T11.red),
    ]),
  ];
}
export function bufferBeam(end: number) {
  const x = end > 0 ? T11.frameFront : T11.frameRear;
  return t11Part(
    `buffer-beam:${end}`,
    [
      ...(end > 0
        ? [
            box(
              -0.08,
              -T11.rearFrameHalfWidth,
              T11.frontBufferBeamBottomZ,
              0.16,
              T11.rearFrameHalfWidth * 2,
              T11.frontBufferBeamTopZ - T11.frontBufferBeamBottomZ,
              T11.red,
            ),
          ]
        : []),
      ...[-1, 1].flatMap((s) => buffer(end, s)),
      ...wagonCoupling(),
    ],
    point(x),
  );
}
function steps(side: number) {
  const rear = T11.doorRear - 0.04,
    width = T11.doorFront - rear + 0.04,
    y = side * T11.stepY - T11.stepDepth / 2;
  return [
    ...[0.48, 0.91, 1.34].map((z) =>
      box(rear, y, z, width, T11.stepDepth, 0.045, T11.red),
    ),
    ...[rear + 0.03, rear + width - 0.03].flatMap((x) => [
      tube(
        point(x, side * T11.stepY, 0.44),
        point(x, side * T11.stepY, T11.cabFloorZ - 0.05),
        0.024,
        T11.red,
      ),
      tube(
        point(x, side * 1.17, T11.cabFloorZ - 0.05),
        point(x, side * T11.stepY, T11.cabFloorZ - 0.05),
        0.024,
        T11.red,
      ),
    ]),
  ];
}

function buffer(end: number, s: number) {
  return [
    box(-0.06, s * 0.875 - 0.15, 0.87, 0.12, 0.3, 0.3, T11.red),
    tube(
      point(0, s * 0.875, 1.04),
      point(end * 0.29, s * 0.875, 1.04),
      0.105,
      T11.red,
    ),
    tube(
      point(end * 0.24, s * 0.875, 1.04),
      point(end * 0.6, s * 0.875, 1.04),
      0.065,
      T11.black,
    ),
    tube(
      point(end * 0.6, s * 0.875, 1.04),
      point(end * 0.65, s * 0.875, 1.04),
      0.23,
      T11.black,
    ),
  ];
}

function frameMembers(flat: boolean) {
  return [
    ...[-1, 1].flatMap((s) => t11FrameCheek(s, flat)),
    ...[-4, ...T11.axles, T11.leadingAxle].map((x) => crossMember(x, flat)),
  ];
}

function reservoirs(key: CityKey) {
  if (key === 't91') return [];
  if (key === 't92') return mainzChassis();
  const front = T11.frameFront - 0.31;
  if (key === 't12')
    return [
      airReservoir(
        front,
        0.19,
        cityLayouts.t12.leadingAxle + 0.94 - cityExtension(key) - front,
      ),
    ];
  return key === 't93'
    ? [airReservoir(front)]
    : [airReservoir(-4.35), airReservoir(front)];
}
function airReservoir(x: number, radius = 0.23, dx = 0) {
  const z = (x > 0 ? T11.frontBufferBeamBottomZ : 0.88) - radius;
  return t11Part(
    `air-reservoir:${x}`,
    [tube(point(x, -0.83, z), point(x, 0.83, z), radius, T11.red)],
    point(dx),
  );
}

function crossMember(x: number, flat: boolean) {
  const top =
    flat || (x >= T11.cabRear && x < T11.cabFront)
      ? T11.cabFloorZ - T11.cabFloorThickness
      : 1.78;
  return box(x, -0.7, top - 0.2, 0.08, 1.4, 0.2, T11.red);
}
function rearCabBox(end: number) {
  const split = T11.cabRear + 0.07;
  return t11Part(
    'rear-cab-box',
    [
      [T11.frameRear, split, T11.cabFloorZ],
      [split, end, T11.cabFloorZ - T11.cabFloorThickness],
    ].map(([a, b, top]) =>
      box(
        a,
        -T11.rearFrameHalfWidth,
        0.88,
        b - a,
        T11.rearFrameHalfWidth * 2,
        top - 0.88,
        T11.red,
      ),
    ),
  );
}

function railGuards(clearance = 0.13) {
  const x = T11.leadingAxle + T11.leadingRadius + clearance;
  return [-1, 1].flatMap((s) => [
    box(x - 0.035, s > 0 ? 0.67 : -0.83, 0.17, 0.07, 0.16, 0.73, T11.red),
    box(x - 0.035, s > 0 ? 0.65 : -0.85, 0.17, 0.15, 0.2, 0.055, T11.red),
  ]);
}

function frontBoxParts(low: boolean, front: number) {
  return low
    ? [
        t11Part('front-box', [
          box(
            T11.smokeboxFootFrontX,
            -0.67,
            1.525,
            front - T11.smokeboxFootFrontX,
            1.34,
            0.035,
            T11.black,
          ),
        ]),
      ]
    : [t11FrontBox()];
}
