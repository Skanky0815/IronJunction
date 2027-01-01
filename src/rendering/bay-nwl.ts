import { cabStairStand } from '../shared/wagon-stairs';
import { mixedBoard, mixedSlider } from './bay-mixed';
import { localParcels } from './bay-post-fittings';
import { g10BrakeCab } from './g10-brake-cab';
import { wagonAxle } from './goods-wagon-running-gear';
import { endFittings } from './goods-wagon-frame';
import { wagonStepAnchor } from './goods-wagon-steps';
import { roofPaint, roofStrips, roofZ } from './local-roof-cap';
import {
  point as p,
  placeAssembly,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import {
  COUPLING_PIN_Z,
  COUPLING_PIVOT_INSET,
  screwCouplingPart,
} from './screw-coupling-model';

const ends = [-1, 1],
  axles = [-3.65, 0, 3.65],
  paint = 0x90483b,
  iron = 0x272722;
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  shapes,
  origin,
});
function adapt(item: Part, shift = 0) {
  const { x, y, z } = item.origin;
  return {
    ...item,
    id: item.id.replace('g10:', 'local:'),
    parent: 'local',
    origin: p(x + shift, y, z),
  };
}
function marks() {
  const a: Record<string, Vec3> = {
    cargo: p(0, 0, 1.22),
    'shunter:1': cabStairStand(1, 5.15),
    'shunter:-1': wagonStepAnchor(-1, -5.15),
  };
  for (const e of ends) {
    a['coupling:' + e] = p(e * (5.8 - COUPLING_PIVOT_INSET), 0, COUPLING_PIN_Z);
    a['couplingTrigger:' + e] = p(e * 5.8, 0, COUPLING_PIN_Z);
    a['tailDisc:' + e] = p(e * 5.8, e * 0.875, 1.04);
    a['loading:0:' + e] = p(0, e * 1.38, 1.22);
    a['work:' + e] = p(0, e * 2.08);
    for (const s of ends) {
      a['buffer:' + e + ':' + s] = p(e * 5.8, s * 0.875, 1.04);
      a['tail:' + e + ':' + s] = p(e < 0 ? -5.1 : 4.04, s * 1.46, 3.12);
    }
  }
  axles.forEach((x, i) => {
    a['axle:' + i] = p(x, 0, 0.5);
    for (const s of ends) a['wheel:' + i + ':' + s] = p(x, s * 0.75, 0.5);
  });
  return a;
}
function frame() {
  return part('bayNwl:frame', [
    ...ends.map((s) =>
      box(-5.1, s * 1.17 - 0.065, 0.92, 10.2, 0.13, 0.22, iron),
    ),
    ...axles.map((x) => box(x - 0.07, -1.28, 0.96, 0.14, 2.56, 0.18, iron)),
    box(-5.01, -1.29, 1.14, 8.97, 2.58, 0.08, 0x614836, 'timber'),
    tube(p(-2.31, 0, 0.83), p(-1.39, 0, 0.83), 0.17, iron),
    tube(p(-5.35, -0.46, 0.81), p(5.35, -0.46, 0.81), 0.038, iron),
  ]);
}
function wall(s: number) {
  const y = s * 1.335 - 0.045;
  return part('bayNwl:wall:' + s, [
    box(-5.09, y, 1.14, 4.34, 0.09, 2.11, paint, 'wagonWood'),
    box(0.75, y, 1.14, 3.29, 0.09, 2.11, paint, 'wagonWood'),
    box(-0.75, y, 3.055, 1.5, 0.09, 0.195, paint, 'wagonWood'),
    ...[
      -5.045, -4.21, -3.18, -2.36, -1.52, -0.81, 0.81, 1.52, 2.36, 3.18, 3.995,
    ].map((x) => box(x - 0.032, s * 1.4 - 0.02, 1.14, 0.064, 0.04, 2.1, iron)),
    ...[1.16, 3.06].map((z) =>
      box(-2.51, s * 1.47 - 0.04, z, 3.39, 0.08, 0.045, iron),
    ),
    ...mixedBoard(s, -5, 4.87, 1.48),
  ]);
}
function endPlanking(e: number) {
  const x = e < 0 ? -5.095 : 4.045;
  const arc = Array.from({ length: 15 }, (_, i) => {
    const y = Math.max(-1.38, Math.min(1.38, (7 - i) * 0.2));
    return p(x, y, roofZ(y) - 0.02);
  });
  return [
    surface([p(x, -1.38, 1.14), p(x, 1.38, 1.14), ...arc], paint, 'wagonWood'),
    ...ends.map((s) =>
      box(x - 0.017, s * 1.345 - 0.035, 1.14, 0.034, 0.07, 2.1, iron),
    ),
  ];
}
function end(e: number) {
  const left = e < 0 ? -5.09 : 3.95;
  return [
    part(
      'beam:' + e,
      endFittings(e, e > 0, true, { x: -e * 0.1, y: 1.33 }),
      p(e * 5.15),
    ),
    {
      ...part(
        'hook:' + e,
        screwCouplingPart('hang').shapes,
        p(e * (5.8 - COUPLING_PIVOT_INSET)),
      ),
      yaw: e === 1 ? 0 : Math.PI,
    },
    part('bayNwl:end:' + e, [
      ...endPlanking(e),
      box(left, -1.29, 1.14, 0.09, 2.58, 2.11, paint, 'wagonWood'),
    ]),
    wall(e),
    mixedSlider(e, 1.47, paint, true),
  ];
}
function roof() {
  const strips = roofStrips(4.62, 4.565)
    .filter((shape) => shape.color === roofPaint)
    .map((shape) => ({
      ...shape,
      color: 0x62615a,
    }));
  return part(
    'bayNwl:roof',
    [
      ...strips,
      ...ends.map((s) =>
        box(-4.62, s * 1.585 - 0.022, 3.097, 9.24, 0.044, 0.065, iron),
      ),
    ],
    p(-0.525),
  );
}
export function placedNwl(
  yaw: number,
  open: boolean,
  phase: number,
  loaded: boolean,
) {
  const parts: Part[] = [
    { id: 'local', origin: p(), yaw, shapes: [], anchors: marks() },
    frame(),
    ...axles.flatMap((x, i) =>
      wagonAxle(x, i, true, phase).map((item) => adapt(item)),
    ),
    ...ends.flatMap(end),
    ...g10BrakeCab().map((item) => adapt(item, 0.85)),
    ...(loaded ? localParcels() : []),
    ...(open ? [] : [roof()]),
  ];
  return placeAssembly({ id: 'local', parts }, {});
}
