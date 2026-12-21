import type { TerminalPlan, HallPlan } from '../levels/station-structures';
import { hallGeometry } from './westhafen-hall';
import { point, HEIGHT_SLANT, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { BED_TOP } from './track-style';
import { PLATFORM_HEIGHT } from './platform-deck';
import { benchPart } from './platform-furniture';
import { placedStationPerson } from './station-people-model';
import { createLegends, SIGN_BIAS } from './lettering/lettering';
import type { ModelLayer } from './model-layer';

const top = BED_TOP + PLATFORM_HEIGHT;
export function firstSigns(plan: HallPlan) {
  const { half, pitch, count } = hallGeometry(plan);
  const offset = plan.spacing / 2 + 3.45;
  return plan.signFrames
    .filter((i) => Number.isInteger(i) && i >= 0 && i <= count)
    .flatMap((i) =>
      plan.labels.map((text, j) => ({
        x: i * pitch - half,
        y: j ? offset : -offset,
        text,
      })),
    );
}
function board(x: number, y: number, tie?: number): Part {
  return {
    id: 'platform-board:' + x + ':' + y,
    origin: point(x, y),
    shapes: [
      ...(tie !== undefined ? hangBoard(tie) : standBoard()),
      box(-0.066, -0.9, 3.12, 0.132, 1.8, 0.86, 0xe3d3ad, 'stationPaint'),
      box(-0.08, -0.83, 3.19, 0.16, 1.66, 0.72, 0x273b34, 'platformIron'),
    ],
  };
}

export function hallSigns(
  layer: ModelLayer,
  angle: number,
  signs: TerminalPlan['signs'],
) {
  const legends = createLegends(layer);
  for (const { x, y, text } of signs)
    for (const s of [-1, 1]) {
      legends.add(
        { text, font: 'serif', fill: 0xffedc4, anchor: [0.5, 0.5] },
        {
          anchor: point(x + 0.09 * s, y, 3.55),
          along: (-s * Math.PI) / 2,
          kx: 0.018,
          kz: 0.017 / HEIGHT_SLANT,
          bias: SIGN_BIAS,
        },
      );
    }
  legends.mount(angle);
}

export function hallFurniture({
  signs,
  waiting,
  carts,
  seats,
}: TerminalPlan): Part[] {
  return [
    ...carts.map(([x, y, a]) => baggageCart(x, y, a)),
    ...signs.map(({ x, y }) => board(x, y)),
    ...seats.map(({ x, y, yaw }, i) => ({
      ...benchPart(),
      id: 'seat:' + i,
      origin: point(x, y, top),
      yaw,
    })),
    ...waiting.flatMap(([kind, x, y], i) =>
      placedStationPerson(
        kind,
        point(x, y, top),
        y > 0 ? Math.PI + 0.23 : 0.1 * i,
      ).map((p) => ({
        id: 'passenger:' + i + ':' + p.id,
        origin: p.position,
        yaw: p.angle,
        shapes: p.shapes,
      })),
    ),
  ];
}

export function concourseParts(): Part[] {
  return [
    {
      id: 'concourse',
      origin: point(),
      shapes: [
        box(-3, -6.5, 0, 7.5, 17, top - 0.09, 0x948979, 'platformStone'),
        box(-3, -6.5, top - 0.09, 7.5, 17, 0.09, 0xafa38a, 'paving'),
        box(4.2, -6.5, top - 0.08, 0.3, 13, 0.09, 0xd3c5a5, 'platformStone'),
        ...[0, 1, 2].map((i) =>
          box(
            -4 + i / 3,
            -6.5,
            0,
            1 / 3,
            17,
            0.38 + (i * (top - 0.38)) / 3,
            0xb5a48b,
            'platformStone',
          ),
        ),
      ],
    },
  ];
}

export function firstFurniture(plan: HallPlan): Part[] {
  const { tie, half } = hallGeometry(plan);
  return [
    ...firstSigns(plan).map(({ x, y }) => board(x, y, tie)),
    ...plan.passengers
      .filter((p) => Math.abs(p.x) <= half)
      .flatMap(({ kind, x, side, angle }, i) =>
        placedStationPerson(
          kind,
          point(x, side * (plan.spacing / 2 + (side > 0 ? 3.11 : 3.16)), top),
          angle,
        ).map((p) => ({
          id: 'guest:' + i + ':' + p.id,
          origin: p.position,
          yaw: p.angle,
          shapes: p.shapes,
        })),
      ),
  ];
}

function hangBoard(tie: number) {
  return [
    tube(
      point(0, -0.8, tie),
      point(0, 0.8, tie),
      0.066,
      0x35433b,
      'platformIron',
    ),
    ...[-0.63, 0.63].map((d) =>
      tube(
        point(0, d, 3.98),
        point(0, d, tie),
        0.041,
        0x35433b,
        'platformIron',
      ),
    ),
  ];
}
function standBoard() {
  return [
    box(-0.07, -0.07, top, 0.14, 0.14, 3.12 - top, 0x35433b, 'platformIron'),
    box(-0.2, -0.2, top, 0.4, 0.4, 0.24, 0x968873, 'platformStone'),
  ];
}

function luggage(x: number, y: number, color: number) {
  return [
    box(
      x - 0.34,
      y - 0.21,
      0.5,
      0.68,
      0.42,
      0.49,
      color,
      'platformWeatheredWood',
    ),
    ...[-0.23, 0.19].map((d) =>
      box(x + d, y - 0.22, 0.49, 0.044, 0.44, 0.51, 0x553826, 'platformWood'),
    ),
    box(x - 0.11, y - 0.03, 0.99, 0.22, 0.06, 0.085, 0x44332a, 'platformIron'),
  ];
}

function baggageCart(x: number, y: number, yaw: number): Part {
  return {
    id: 'luggage:' + x,
    origin: point(x, y, top),
    yaw,
    shapes: [
      box(
        -1.22,
        -0.48,
        0.39,
        2.44,
        0.96,
        0.11,
        0x966d49,
        'platformWeatheredWood',
      ),
      ...cartWheels(),
      ...cartHandle(),
      ...luggage(-0.7, 0.11, 0x88513a),
      ...luggage(0.05, -0.16, 0x544736),
      ...luggage(0.79, 0.13, 0xb18554),
    ],
  };
}

function cartWheels() {
  return [
    ...[-0.86, 0.86].flatMap((a) =>
      [-1, 1].flatMap((s) => [
        tube(
          point(a, 0.4 * s, 0.23),
          point(a, 0.5 * s, 0.23),
          0.23,
          0x343936,
          'platformIron',
        ),
        tube(
          point(a, 0.5 * s, 0.23),
          point(a, 0.53 * s, 0.23),
          0.12,
          0x926f48,
          'platformWood',
        ),
      ]),
    ),
  ];
}
function cartHandle() {
  return [
    ...[-0.4, 0.4].map((d) =>
      tube(
        point(-1.15, d, 0.43),
        point(-1.43, d, 1.12),
        0.046,
        0x405549,
        'platformIron',
      ),
    ),
    tube(
      point(-1.43, -0.4, 1.12),
      point(-1.43, 0.4, 1.12),
      0.048,
      0x405549,
      'platformIron',
    ),
  ];
}
