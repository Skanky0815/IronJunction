import type { BulkLoad } from './cargo-bed';
import type { GameState, Vehicle } from '../shared/types';
import type { VehicleHit } from './vehicle-catalog';
import {
  point,
  placeAssembly,
  project,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { wagonClasses } from '../simulation/wagon-classes';
import { box, tube } from './platform-primitives';
import { bogieTrackPose } from './cc-track-pose';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { endFittings } from './goods-wagon-frame';
import { grabLoop, wagonStepAnchor } from './goods-wagon-steps';
import { ownedPlate } from './goods-wagon-plates';
import { shelterBounds, shortCab, shortStep } from './short-wagon-cab';
import { RAIL_LEVEL } from './track-style';
import {
  floor,
  halfBody,
  endPivot,
  lidPivot,
  part,
  shortBody,
  shortHinge,
  sides,
  wallTop,
} from './short-wagon-body';

const a6 = wagonClasses.find((c) => c.key === 'omku')!;
const a7 = wagonClasses.find((c) => c.key === 'kr')!;
type Short = Pick<Vehicle, 'model'> &
  Partial<
    Pick<
      Vehicle,
      'brakeCab' | 'number' | 'administration' | 'load' | 'capacity' | 'cargo'
    >
  >;
export const isShortWagon = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'wagon' && (v.model === a6.model || v.model === a7.model);
export const shortFill = (v: Short) =>
  Math.round(Math.min(1, (v.load ?? 0) / (v.capacity || 15)) * 20) / 20;

export function shortBulkLoad(v: Short): BulkLoad {
  if (v.model === a7.model) return 'limestone';
  return v.cargo === 'Schotter' ? 'gravel' : 'coal';
}

function layout(v: Short) {
  const kr = v.model === a7.model,
    c = kr ? a7 : a6,
    cab = !!v.brakeCab;
  const spec = cab ? c.withCab! : c;
  return {
    kr,
    cab,
    half: spec.length / 2 - 0.65,
    pivot: spec.axleBase! / 2,
    shift: cab ? -0.35 : 0,
  };
}

export const shortTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, layout(v).pivot);
const lamp = (end: number, side: number, kr: boolean) =>
  point(end * 2.56, side * 1.54, wallTop(kr) + 0.12);

function endPoints(v: Short, end: number) {
  const { kr, cab, half, pivot, shift } = layout(v),
    x = end * half;
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point(x + end * 0.65, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    [
      'shunter:' + end,
      cab && end > 0 ? shortStep(x) : wagonStepAnchor(end, x, end),
    ],
    ['axle:' + end, point(end * pivot, 0, 0.5)],
    ...sides.flatMap((s) => [
      ['buffer:' + end + ':' + s, point(x + end * 0.65, s * 0.875, 1.04)],
      ['wheel:' + end + ':' + s, point(end * pivot, s * 0.75)],
      ['tail:' + end + ':' + s, transform(lamp(end, s, kr), point(shift), 0)],
      [
        'hinge:' + s + ':' + end,
        transform(shortHinge(s, end, 0).origin, point(shift), 0),
      ],
    ]),
  ];
}

export function shortAnchors(v: Short): Record<string, Vec3> {
  const { kr, shift } = layout(v);
  return Object.fromEntries([
    ...sides.flatMap((end) => endPoints(v, end)),
    ['cargo', point(shift, 0, floor)],
    ...sides.flatMap((s) => [
      ['load:' + s, point(shift + s * halfBody(kr), 0, floor)],
      ['door:' + s, point(shift, shortHinge(s, 1, 0).origin.y, floor)],
    ]),
    ...sides.flatMap((s) =>
      kr
        ? [-1, 0, 1].map((i) => [
            'lid:' + s + ':' + i,
            transform(lidPivot(i, s), point(shift), 0),
          ])
        : [['trunnion:' + s, transform(endPivot(kr, s), point(shift), 0)]],
    ),
  ]);
}

export function shortPlates(v: Short) {
  const { kr, shift } = layout(v);
  const number = v.number?.match(/\d[\d ]*$/)?.[0] ?? (kr ? '52134' : '54713');
  return [
    ownedPlate(
      {
        x: shift - 1.71,
        reverseX: shift + 1.71,
        y: 1.529,
        z: wallTop(kr) - 0.217,
        height: 0.207,
        mark: 'preussen',
        caption: {
          district: kr ? 'Elberfeld' : 'Magdeburg',
          lines: [number, kr ? 'Kr' : 'Omk[u]'],
          size: kr ? 0.11 : 0.137,
        },
      },
      v.administration,
    ),
  ];
}

function adopt(p: Part): Part {
  return { ...p, id: p.id.replace(/^[^:]+:/, 'short:'), parent: 'short' };
}

function frame(v: Short) {
  const { half, cab, pivot } = layout(v);
  return [
    part('frame', [
      ...sides.flatMap((s) => [
        box(-half, s * 1.1 - 0.065, 0.94, half * 2, 0.13, 0.26, 0x353a34),
        box(-half, s * 1.1 - 0.095, 1.17, half * 2, 0.19, 0.05, 0x52564b),
        box(-half, s * 1.1 - 0.095, 0.93, half * 2, 0.19, 0.04, 0x464a40),
      ]),
      ...[-pivot, 0, pivot].map((x) =>
        box(x - 0.09, -1.23, 1.01, 0.18, 2.46, 0.18, 0x363932),
      ),
      ...(cab
        ? [tube(point(-pivot, 0, 0.73), point(half, 0, 0.73), 0.03, 0x43483f)]
        : []),
    ]),
    ...sides.map((d) =>
      part(
        'end:' + d,
        endFittings(d, false, !(cab && d > 0), 'none'),
        point(d * half),
      ),
    ),
    ...wagonRunningGear(2 * pivot, cab).map(adopt),
    ...(cab ? shortCab(half) : []),
  ];
}

function holders(kr: boolean) {
  return part(
    'holders',
    sides.flatMap((d) =>
      sides.flatMap((s) => {
        const p = lamp(d, s, kr);
        return [
          box(p.x - 0.04, p.y - 0.1, p.z - 0.2, 0.08, 0.2, 0.04, 0x404039),
          tube(point(p.x, p.y, p.z - 0.18), p, 0.029, 0x393e3b),
        ];
      }),
    ),
  );
}

function wallGrips(v: Short, front: number) {
  const { kr, shift, half, cab } = layout(v);
  return sides
    .filter((d) => d < 0 || !cab)
    .map((d) => {
      const pivot = endPivot(kr, d);
      const x = pivot.x + shift - d * half;
      const angle = !kr && d < 0 && !shortFill(v) ? d * front * 0.92 : 0;
      const rotate = (p: Vec3) =>
        point(
          (p.x - x) * Math.cos(angle) - (p.z - pivot.z) * Math.sin(angle),
          p.y,
          (p.x - x) * Math.sin(angle) + (p.z - pivot.z) * Math.cos(angle),
        );
      const shapes = grabLoop(d, d, { x: d * x, y: 1.32 }).map((s) => ({
        ...s,
        from: rotate(s.from),
        to: rotate(s.to),
      }));
      return part('grip:' + d, shapes, pivot);
    });
}

export function placedShort(v: Short, yaw = 0, open = 0, front = 0) {
  const { kr, shift } = layout(v);
  const body = [
    ...shortBody(kr, shortFill(v), open, front, shortBulkLoad(v)),
    ...wallGrips(v, front),
    holders(kr),
  ];
  const parts: Part[] = [
    { id: 'short', origin: point(), yaw, anchors: shortAnchors(v), shapes: [] },
    ...frame(v),
    ...body.map((p) => ({
      ...p,
      origin: transform(p.origin, point(shift), 0),
    })),
  ];
  return placeAssembly({ id: 'short', parts }, {});
}

export function shortBounds(v: Short, angle: number, lift = 0) {
  const { half, pivot, shift, cab, kr } = layout(v);
  const top = kr ? 2.96 : wallTop(kr) + 0.4 * shortFill(v);
  const corners = [
    [-half - 0.65, half + 0.65, 1.065, 1.04],
    [-pivot, pivot, 0.82, 0],
    [shift - 2.7, shift + 2.7, 1.56, 1.22],
    [shift - 2.7, shift + 2.7, 1.56, wallTop(kr) + 0.12],
    [shift - 2.7, shift + 2.7, 0.1, top],
    ...(cab ? [shelterBounds(half)] : []),
  ];
  const points = corners.flatMap(([low, high, y, z, offset = 0]) => {
    const p = project(point(0, 0, z + lift));
    const o = transform(point(p.x, p.y), point(), -angle);
    return [
      point(o.x + low, o.y + offset - y),
      point(o.x + high, o.y + offset + y),
    ];
  });
  return {
    rotation: angle,
    left: Math.min(...points.map((p) => p.x)),
    right: Math.max(...points.map((p) => p.x)),
    top: Math.min(...points.map((p) => p.y)),
    bottom: Math.max(...points.map((p) => p.y)),
  };
}

export const containsShort: VehicleHit = (v, pose, p, padding) => {
  const local = transform(
    point(p.x - pose.x, p.y - pose.y),
    point(),
    -pose.angle,
  );
  const b = shortBounds(v, pose.angle, RAIL_LEVEL);
  return (
    local.x >= b.left - padding &&
    local.x <= b.right + padding &&
    local.y >= b.top - padding &&
    local.y <= b.bottom + padding
  );
};
