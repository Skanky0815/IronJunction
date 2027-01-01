import { sax316Step } from '../shared/open-wagon-stands';
import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  flatWagonPart as part,
  FLAT_RED as red,
  FLAT_BLACK as iron,
} from './flat-wagon-spec';
import {
  brakeCabGlass,
  BRAKEMAN_CONTROL,
  BRAKEMAN_EYE,
  BRAKEMAN_STAND,
} from './brake-cab-interior';
import { flatWagonCabDoors } from './flat-wagon-cab-doors';

const sides = [-1, 1];

export function sax316Cab(
  x: number,
  floor = 2.49,
  profile: 'saxon' | 'bay301' | 'mffe' = 'saxon',
): Part[] {
  return [
    cabDeck(x, floor),
    part(
      'cab-walls',
      [
        ...endWall(0.705),
        ...lookout(),
        ...sides.flatMap((d) => sideWall(d, profile === 'bay301')),
      ],
      point(x, 0, floor),
    ),
    part('cab-roof', roof(profile === 'mffe'), point(x, 0, floor)),
    saxonCabSeat(x + 0.27, floor, 0.4),
    ...flatWagonCabDoors(x + 0.08).map((p) => ({
      ...p,
      origin: point(p.origin.x, p.origin.y, floor),
    })),
    ...sides.map((d) => part('cab-access:' + d, access(d, floor), point(x))),
  ];
}
function cabDeck(x: number, floor: number) {
  return part(
    'cab-deck',
    [
      box(0.02, -1.26, 1.16, 0.78, 2.52, 0.04, iron),
      box(0.06, -0.65, floor - 0.085, 0.71, 1.3, 0.085, iron),
    ],
    point(x),
  );
}
function endWall(x: number) {
  return [
    box(x, -0.635, 0, 0.065, 1.27, 1.08, red, 'wagonWood'),
    box(x, -0.635, 1.08, 0.065, 0.17, 0.54, red),
    box(x, 0.465, 1.08, 0.065, 0.17, 0.54, red),
    box(x, -0.22, 1.08, 0.065, 0.44, 0.54, red),
    ...sides.flatMap((d) =>
      brakeCabGlass(
        point(x + 0.032, d * 0.3425 - 0.1225, 1.08),
        0.245,
        0.54,
        'x',
      ),
    ),
    box(x, -0.635, 1.33, 0.065, 1.27, 0.035, red),
  ];
}
function lookout() {
  return [
    box(0.12, -0.635, 0, 0.06, 1.27, 1.09, red, 'wagonWood'),
    box(-0.4, -0.635, 1.09, 0.58, 1.27, 0.055, red),
    box(-0.4, -0.635, 1.145, 0.06, 1.27, 0.475, red, 'wagonWood'),
    tube(point(0.67, 0, 0), point(0.67, 0, 0.91), 0.024, iron),
  ];
}
function sideWall(d: number, solid: boolean) {
  const y = d * 0.6 - 0.035;
  return [
    box(0.12, y, 0, 0.1, 0.07, 1.62, red, 'wagonWood'),
    box(0.68, y, 0, 0.025, 0.07, 1.62, red),
    box(0.22, y, 1.58, 0.46, 0.07, 0.04, red),
    ...(solid
      ? [box(-0.34, y, 1.145, 0.46, 0.07, 0.475, red, 'wagonWood')]
      : sideWindow(d, y)),
  ];
}
function sideWindow(d: number, y: number) {
  return [
    box(-0.34, y, 1.145, 0.085, 0.07, 0.475, red),
    box(0.055, y, 1.145, 0.065, 0.07, 0.475, red),
    box(-0.255, y, 1.36, 0.31, 0.07, 0.032, red),
    ...brakeCabGlass(point(-0.255, d * 0.6, 1.145), 0.31, 0.475, 'y'),
  ];
}
function roof(round: boolean) {
  const edge = (x: number, y: number) =>
    point(x, y, round ? 1.79 - 0.4 * y * y : 1.68 - 0.12 * y * y);
  return [
    box(-0.4, -0.635, 1.62, 1.17, 1.27, 0.01, red),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = (i - 4) * 0.18,
        b = a + 0.18;
      return [
        surface(
          [edge(-0.46, a), edge(0.83, a), edge(0.83, b), edge(-0.46, b)],
          0x595954,
          'wagonRoof',
        ),
        ...[-0.4, 0.77].map((x) =>
          surface(
            [point(x, a, 1.62), point(x, b, 1.62), edge(x, b), edge(x, a)],
            red,
          ),
        ),
      ];
    }).flat(),
  ];
}
function access(d: number, floor: number) {
  const at = (x: number, t: number) =>
    point(x, d * (1.15 - 0.55 * t), 1.2 + (floor - 1.26) * t);
  return [
    ...[0.15, 0.71].flatMap((x) => [
      tube(at(x, 0), at(x, 1), 0.035, iron),
      tube(at(x, 0), point(x, d * 1.15, 1.94), 0.018, iron),
      tube(point(x, d * 1.15, 1.94), point(x, d * 0.635, 3.13), 0.018, iron),
      tube(point(x, d * 1.15, 0.68), at(x, 0), 0.025, iron),
    ]),
    box(
      sax316Step.x - 0.3,
      d * (sax316Step.y - 0.06) - 0.19,
      sax316Step.z - 0.045,
      0.6,
      0.38,
      0.045,
      iron,
    ),
    ...[0.2, 0.4, 0.6, 0.8].map((t) =>
      tube(at(0.15, t), at(0.71, t), 0.029, iron),
    ),
    tube(
      point(0.72, d * 0.16, 1.2),
      point(0.72, d * 0.55, floor - 0.07),
      0.038,
      iron,
    ),
  ];
}

export function saxonCabSeat(x: number, z: number, control: number): Part {
  return {
    ...part(
      'brake-cab-interior',
      [
        box(
          -0.15,
          -0.28,
          0.51,
          0.32,
          0.56,
          0.05,
          0x746044,
          'wagonInteriorWood',
        ),
        box(-0.14, -0.24, 0, 0.12, 0.48, 0.51, iron),
      ],
      point(x, 0, z),
    ),
    anchors: {
      [BRAKEMAN_STAND]: point(),
      [BRAKEMAN_CONTROL]: point(control, 0, 0.89),
      [BRAKEMAN_EYE]: point(0.07, 0, 1.34),
      'brakeman:seat': point(0, 0, 0.56),
    },
  };
}
