import { rostockByModel } from '../shared/rostock-tank';
import { bayTank } from '../shared/bay-tanks';
import { bayTankAnchors, placedBayTank } from './bay-tank-model';
import { saxonTankTypes } from '../shared/saxon-tanks';
import { point, placeAssembly, type Part, type Vec3 } from './modular/assembly';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { wagonStepAnchor } from './goods-wagon-steps';
import { OMK } from './omk-geometry';
import { tankDeckStand } from '../shared/open-wagon-stands';
import { a1CabRoof, omkCabRoof } from './omk-brake-platform';
import { omkGroundedCab } from './omk-grounded-cab';
import { box, tube } from './platform-primitives';
import { saxonTank, tankOffset } from './kessel-plate';
import { kesselBody } from './kessel-body';
import { wagonSpec } from '../simulation/wagon-classes';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';

export const KESSEL_MODEL = 'P · Kesselwagen (Privatwagen)';
const ends = [-1, 1];
const pivot = 2.25;
export const isKessel = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'wagon' &&
  (v.model === KESSEL_MODEL ||
    !!rostockByModel(v.model) ||
    !!bayTank(v.model) ||
    saxonTankTypes.some((t) => t.model === v.model));
export const kesselTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, (bayTank(v.model)?.axleBase ?? 2 * pivot) / 2);
const frameEnd = (cab: boolean) =>
  wagonSpec(KESSEL_MODEL, cab).length / 2 - 0.65;
const holder = (x: number, side: number) => point(x, side * 1.19, 1.65);

function endAnchors(cab: boolean, end: number) {
  const x = end * frameEnd(cab);
  const step = cab && end > 0 ? tankDeckStand(x) : wagonStepAnchor(end, x, end);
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

export function kesselAnchors(
  cab: boolean,
  model?: string,
): Record<string, Vec3> {
  const t = bayTank(model);
  if (t) return bayTankAnchors(t);
  const x = tankOffset(cab);
  return {
    ...Object.fromEntries(ends.flatMap((end) => endAnchors(cab, end))),
    dome: point(x, 0, 3.865),
    outlet: point(x + 0.34, 0, 0.81),
  };
}

function chassis(
  half: number,
  cab: boolean,
  phase: number,
  frame?: number,
): Part[] {
  return [
    {
      id: 'kessel:frame',
      parent: 'kessel',
      origin: point(),
      shapes: [
        ...ends.flatMap((s) => sideBeam(half, s, frame)),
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
    ...wagonRunningGear(2 * pivot, cab, phase).map(adopt),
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

function cabin(half: number, flushRoof: boolean, rostock: boolean) {
  return omkGroundedCab(true, rostock ? a1CabRoof : omkCabRoof).map((p) => ({
    ...adopt(p),
    ...(flushRoof && p.id.endsWith(':brake-cab-roof')
      ? { shapes: omkCabRoof(3.405, 4.115, 0.61) }
      : {}),
    origin: point(
      p.origin.x + half - OMK.frameEnd,
      p.origin.y,
      p.origin.z +
        (!flushRoof && !rostock && p.id.endsWith(':brake-cab-roof')
          ? 0.035
          : 0),
    ),
  }));
}

export function placedKessel(
  cab: boolean,
  angle = 0,
  number = '',
  model?: string,
  phase = 0,
  hose: Part['shapes'] = [],
) {
  const t = bayTank(model);
  if (t) return placedBayTank(t, angle, phase, hose);
  const half = frameEnd(cab);
  const parts: Part[] = [
    {
      id: 'kessel',
      origin: point(),
      yaw: angle,
      shapes: hose,
      anchors: kesselAnchors(cab),
    },
    ...chassis(half, cab, phase, saxonTank(number, cab, model)?.frame),
    ...kesselBody(cab, number, model),
    ...(cab
      ? cabin(half, !!saxonTank(number, cab, model), !!rostockByModel(model))
      : []),
  ];
  return placeAssembly({ id: 'kessel', parts }, {});
}
function sideBeam(half: number, s: number, frame?: number) {
  const x = -half,
    y = s * 1.1,
    w = half * 2;
  return [
    box(x, y - 0.065, 0.94, w, 0.13, 0.26, frame ?? 0x353a34),
    box(x, y - 0.095, 1.17, w, 0.19, 0.05, frame ?? 0x52564b),
    box(x, y - 0.095, 0.93, w, 0.19, 0.04, frame ?? 0x464a40),
  ];
}
