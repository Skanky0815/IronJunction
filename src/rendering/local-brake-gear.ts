import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';

const iron = 0x292d2b;
const edge = 0x3c403c;
const ends = [-1, 1];
const shoeOffset = 0.57;
const height = 0.39;
const pullY = 0;
const pullZ = 0.71;

function shoe(x: number, side: number, lean: number) {
  const y = side * 0.75;
  return [
    box(x - 0.045, y - 0.064, 0.305, 0.09, 0.128, 0.31, iron),
    tube(p(x, y, height), p(x + lean, side * 0.96, 1.01), 0.032, edge),
  ];
}

const beam = (x: number, y = -0.75, width = 1.5) =>
  box(x - 0.034, y, height - 0.036, 0.068, width, 0.072, iron);

export function axleBrakeParts(base: number): Part[] {
  return ends.flatMap((e, i) =>
    ends.map((side) => ({
      id: 'local:brakes:' + i + ':' + side,
      parent: 'local',
      origin: p((e * base) / 2),
      shapes: axleBrakes(side),
    })),
  );
}

function axleBrakes(side: number) {
  return [
    ...ends.flatMap((e) => shoe(e * shoeOffset, side, e * 0.095)),
    tube(
      p(-shoeOffset, side * 0.51, height),
      p(shoeOffset, side * 0.51, height),
      0.023,
      edge,
    ),
    ...ends.map((e) => beam(e * shoeOffset, side < 0 ? -0.75 : 0, 0.75)),
  ];
}

function lever(x: number) {
  return [
    tube(p(x, pullY, height), p(x, pullY, 1.01), 0.04, iron),
    tube(p(x, pullY - 0.07, pullZ), p(x, pullY + 0.07, pullZ), 0.05, edge),
  ];
}

export function brakeLinkage(base: number, four: boolean) {
  const reach = four ? base / 2 : base / 2 - shoeOffset;
  return [
    tube(p(-reach, pullY, pullZ), p(reach, pullY, pullZ), 0.024, edge),
    ...(four
      ? []
      : ends.flatMap((e) => [
          ...lever(e * reach),
          box(
            e * reach - 0.044,
            pullY - 0.044,
            0.99,
            0.088,
            0.088,
            0.155,
            iron,
          ),
        ])),
    tube(p(0.55, -0.45, 0.75), p(0.85, -0.45, 0.75), 0.039, edge),
    tube(p(0.85, -0.45, 0.75), p(0.69, pullY, pullZ), 0.038, iron),
    tube(p(0.69, pullY, pullZ), p(0.69, pullY, 1.14), 0.033, iron),
    ...ends.map((e) =>
      box(e * 0.46 - 0.03, -0.49, 0.9, 0.06, 0.08, 0.24, iron),
    ),
  ];
}

export function truckBrakes(base: number) {
  const x = base / 2 - shoeOffset;
  return [
    ...lever(0),
    tube(p(-x, pullY, height), p(x, pullY, height), 0.028, edge),
    ...ends.flatMap((e) => [
      beam(e * x),
      ...ends.flatMap((s) => shoe(e * x, s, -e * 0.07)),
    ]),
  ];
}
