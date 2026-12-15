import { point, placeAssembly, type Part, type Vec3 } from './modular/assembly';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { wagonStepAnchor } from './goods-wagon-steps';
import { OMK } from './omk-geometry';
import { omkGroundedCab, OMK_CAB_STEP } from './omk-grounded-cab';
import { box, tube } from './platform-primitives';
import { tankOffset } from './kessel-plate';
import { kesselBody } from './kessel-body';
import { wagonSpec } from '../simulation/wagon-classes';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';

export const KESSEL_MODEL = 'P · Kesselwagen (Privatwagen)';
const ends = [-1, 1];
const pivot = 2.25;
export const isKessel = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'wagon' && v.model === KESSEL_MODEL;
export const kesselTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, pivot);
const frameEnd = (cab: boolean) =>
  wagonSpec(KESSEL_MODEL, cab).length / 2 - 0.65;
const holder = (x: number, side: number) => point(x, side * 1.19, 1.65);

function endAnchors(cab: boolean, end: number) {
  const x = end * frameEnd(cab);
  const step =
    cab && end > 0
      ? point(x - 0.3, 1.3, OMK_CAB_STEP)
      : wagonStepAnchor(end, x, end);
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point(x + end * 0.65, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    ['shunter:' + end, step],
    ['axle:' + end, point(end * pivot, 0, 0.5)],
    ['ladder:' + end, point(tankOffset(cab) - 0.675, end * 1.26, 0.78)],
    ...ends.flatMap((side) => [
      [`buffer:${end}:${side}`, point(x + end * 0.65, side * 0.875, 1.04)],
      [`tail:${end}:${side}`, holder(x, side)],
      [`wheel:${end}:${side}`, point(end * pivot, side * 0.75)],
    ]),
  ];
}

export function kesselAnchors(cab: boolean): Record<string, Vec3> {
  const x = tankOffset(cab);
  return {
    ...Object.fromEntries(ends.flatMap((end) => endAnchors(cab, end))),
    dome: point(x, 0, 3.865),
    outlet: point(x + 0.34, 0, 0.81),
  };
}

function chassis(half: number, cab: boolean): Part[] {
  return [
    {
      id: 'kessel:frame',
      parent: 'kessel',
      origin: point(),
      shapes: [
        ...ends.flatMap((s) => [
          box(-half, s * 1.1 - 0.065, 0.94, half * 2, 0.13, 0.26, 0x353a34),
          box(-half, s * 1.1 - 0.095, 1.17, half * 2, 0.19, 0.05, 0x52564b),
          box(-half, s * 1.1 - 0.095, 0.93, half * 2, 0.19, 0.04, 0x464a40),
        ]),
        ...[-pivot, 0, pivot].map((x) =>
          box(x - 0.09, -1.1, 1.01, 0.18, 2.2, 0.18, 0x363932),
        ),
      ],
    },
    ...ends.map((end) => ({
      id: 'kessel:end:' + end,
      parent: 'kessel',
      origin: point(end * half),
      shapes: [
        ...endFittings(end, false, !(cab && end > 0), 'none'),
        ...ends.flatMap(socket),
      ],
    })),
    ...wagonRunningGear(2 * pivot, cab).map(adopt),
  ];
}

function socket(side: number) {
  const p = holder(0, side);
  return [
    tube(point(0, p.y, 1.14), p, 0.028, 0x43483f),
    box(-0.045, p.y - 0.05, p.z - 0.11, 0.09, 0.1, 0.11, 0x505648),
  ];
}

function adopt(p: Part): Part {
  return { ...p, id: p.id.replace(/^[^:]+:/, 'kessel:'), parent: 'kessel' };
}

function cabin(half: number) {
  return omkGroundedCab(true).map((p) => ({
    ...adopt(p),
    origin: point(
      p.origin.x + half - OMK.frameEnd,
      p.origin.y,
      p.origin.z + (p.id.endsWith(':brake-cab-roof') ? 0.035 : 0),
    ),
  }));
}

export function placedKessel(cab: boolean, angle = 0, number = '') {
  const half = frameEnd(cab);
  const parts: Part[] = [
    {
      id: 'kessel',
      origin: point(),
      yaw: angle,
      shapes: [],
      anchors: kesselAnchors(cab),
    },
    ...chassis(half, cab),
    ...kesselBody(cab, number),
    ...(cab ? cabin(half) : []),
  ];
  return placeAssembly({ id: 'kessel', parts }, {});
}
