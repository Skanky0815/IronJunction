import { MFFE_X } from '../shared/regional-studies';
import { saxA7Style } from '../shared/saxon-a7';
import { saxA6Style } from '../shared/saxon-a6';
import { workBody } from './work-wagon-body';
import { workSpec, workStand, workPlates } from './work-wagon-spec';
import { bulkLoadOf, type BulkLoad } from './cargo-bed';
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
import { ownedPlate, type WagonPlate } from './goods-wagon-plates';
import {
  shortWorkStand,
  workDeckStand,
  shelterStand,
} from '../shared/open-wagon-stands';
import { shelterBounds, shortCab } from './short-wagon-cab';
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
const workClasses = new Map(
  wagonClasses.filter((c) => workSpec(c.model)).map((c) => [c.model, c]),
);
type Short = Pick<Vehicle, 'model'> &
  Partial<
    Pick<
      Vehicle,
      'brakeCab' | 'number' | 'administration' | 'load' | 'capacity' | 'cargo'
    >
  >;
export const isKr = (v: Short) => v.model === a7.model || !!saxA7Style(v.model);
export const isShortWagon = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'wagon' &&
  (v.model === a6.model ||
    !!saxA6Style(v.model) ||
    isKr(v) ||
    workClasses.has(v.model));
export const shortFill = (v: Short) =>
  Math.round(
    Math.min(
      1,
      (v.load ?? 0) /
        (v.capacity || (workClasses.get(v.model)?.capacity ?? 15)),
    ) * 20,
  ) / 20;

export function shortBulkLoad(v: Short): BulkLoad {
  if (isKr(v)) return 'quicklime';
  return bulkLoadOf(v.cargo ?? '') ?? 'coal';
}

function layout(v: Short) {
  const kr = isKr(v),
    work = workSpec(v.model),
    c = workClasses.get(v.model) ?? (kr ? a7 : a6),
    cab = !work && !!v.brakeCab;
  const spec = cab ? c.withCab! : c;
  return {
    kr,
    work,
    height: work ? work.top : wallTop(kr),
    extent: work ? work.half + 0.12 : 2.7,
    cab,
    half: spec.length / 2 - 0.65,
    pivot: work ? work.pivot : spec.axleBase! / 2,
    shift: work ? work.shift : cab ? -0.35 : 0,
  };
}

export const shortTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, layout(v).pivot);
const lamp = (end: number, side: number, height: number, x = 2.56) =>
  point(end * x, side * 1.54, height + 0.12);

function endPoints(v: Short, end: number) {
  const { height, half, pivot, shift, work } = layout(v),
    x = end * half;
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point(x + end * 0.65, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    ['shunter:' + end, shunterStep(v, end, x)],
    ['axle:' + end, point(end * pivot, 0, 0.5)],
    ...sides.flatMap((s) => [
      ['buffer:' + end + ':' + s, point(x + end * 0.65, s * 0.875, 1.04)],
      ['wheel:' + end + ':' + s, point(end * pivot, s * 0.75)],
      [
        'tail:' + end + ':' + s,
        transform(
          lamp(end, s, height, work ? work.half - 0.1 : undefined),
          point(shift),
          0,
        ),
      ],
      [
        'hinge:' + s + ':' + end,
        transform(shortHinge(s, end, 0).origin, point(shift), 0),
      ],
    ]),
  ];
}

export function shortAnchors(v: Short): Record<string, Vec3> {
  const { kr, shift, work } = layout(v);
  return Object.fromEntries([
    ...sides.flatMap((end) => endPoints(v, end)),
    ['cargo', point(shift, 0, floor)],
    ...sides.flatMap((s) => [
      [
        'load:' + s,
        point(shift + s * (work ? work.half : halfBody(kr)), 0, floor),
      ],
      ['door:' + s, point(shift, shortHinge(s, 1, 0).origin.y, floor)],
    ]),
    ...sides.flatMap((s) =>
      work
        ? []
        : kr
          ? [-1, 0, 1].map((i) => [
              'lid:' + s + ':' + i,
              transform(lidPivot(i, s), point(shift), 0),
            ])
          : [['trunnion:' + s, transform(endPivot(kr, s), point(shift), 0)]],
    ),
  ]);
}

function workOwner(v: Short) {
  return v.model === MFFE_X ? 'mecklenburg' : v.administration;
}
export function shortPlates(v: Short): WagonPlate[] {
  const { kr, shift, work, height } = layout(v);
  const km = saxA7Style(v.model);
  const number =
    (v.number ?? saxA6Style(v.model)?.number)?.match(/\d[\d ]*$/)?.[0] ??
    km?.number ??
    (work ? work.number : kr ? '52134' : '54713');
  if (work) return workPlates(work, number, workOwner(v));
  if (km) return [kmPlate(number, shift, height, km.letteringYear === 1922)];
  const mark = kr ? 'Kr' : saxA6Style(v.model) ? 'Omk(u)' : 'Omk[u]';
  return [
    ownedPlate(
      {
        x: shift - 1.71,
        reverseX: shift + 1.71,
        y: 1.529,
        z: height - 0.217,
        height: 0.207,
        mark: 'preussen',
        caption: {
          district: kr ? 'Elberfeld' : 'Magdeburg',
          lines: [number, mark],
          size: kr ? 0.11 : 0.137,
        },
      },
      saxA6Style(v.model) ? 'sachsen' : v.administration,
    ),
  ];
}

function adopt(p: Part): Part {
  return { ...p, id: p.id.replace(/^[^:]+:/, 'short:'), parent: 'short' };
}

function frame(v: Short) {
  const { half, cab, pivot, work } = layout(v);
  const braked = cab || !!work?.braked;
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
      ...(braked
        ? [tube(point(-pivot, 0, 0.73), point(half, 0, 0.73), 0.03, 0x43483f)]
        : []),
    ]),
    ...sides.map((d) =>
      part(
        'end:' + d,
        endFittings(d, false, !(braked && d > 0), 'none'),
        point(d * half),
      ),
    ),
    ...wagonRunningGear(2 * pivot, braked).map(adopt),
    ...(work ? workStand(work) : cab ? shortCab(half) : []),
  ];
}

function holders(height: number, x?: number) {
  return part(
    'holders',
    sides.flatMap((d) =>
      sides.flatMap((s) => {
        const p = lamp(d, s, height, x);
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
  const { kr, shift, work, height } = layout(v);
  const body = work
    ? [
        ...workBody(work, v.cargo, shortFill(v), open),
        holders(height, work.half - 0.1),
      ]
    : [
        ...shortBody(kr, shortFill(v), open, front, shortBulkLoad(v)),
        ...wallGrips(v, front),
        holders(height),
      ];
  const parts: Part[] = [
    { id: 'short', origin: point(), yaw, anchors: shortAnchors(v), shapes: [] },
    ...frame(v),
    ...body.map((p) => ({
      ...p,
      origin: transform(p.origin, point(shift), 0),
    })),
  ];
  const early =
    saxA6Style(v.model) || saxA7Style(v.model)?.letteringYear === 1913;
  return placeAssembly(
    { id: 'short', parts: early ? parts.map(saxonIron) : parts },
    {},
  );
}

export function shortBounds(v: Short, angle: number, lift = 0) {
  const { half, pivot, shift, cab, kr, height, extent, work } = layout(v);
  const top = kr ? 2.96 : height + (work ? 0.12 : 0.4 * shortFill(v));
  const corners = [
    [-half - 0.65, half + 0.65, 1.065, 1.04],
    [-pivot, pivot, 0.82, 0],
    [shift - extent, shift + extent, 1.56, 1.22],
    [shift - extent, shift + extent, 1.56, height + 0.12],
    [shift - extent, shift + extent, 0.1, top],
    ...(cab ? [shelterBounds(half)] : []),
    ...workCorners(work, v.cargo),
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

function workCorners(work: ReturnType<typeof workSpec> | null, cargo?: string) {
  if (!work) return [];
  const corners =
    cargo === 'Schnittholz'
      ? [[work.shift - work.half, work.shift + work.half, 1.3, 2.3]]
      : [];
  if (cargo === 'Schotter') corners.push([work.shift, work.shift, 0, 2.11]);
  if (work.number === '4920') corners.push([1.35, 2.1, 1.3, 2.41]);
  else if (work.braked)
    corners.push([2.15, 2.93, 1.3, work.stand === 'house' ? 3.06 : 2.41]);
  return corners;
}

function shunterStep(v: Short, end: number, x: number) {
  if (v.model === MFFE_X && end > 0) return shortWorkStand;
  const { work, cab } = layout(v);
  if (work?.stand === 'platform' && end > 0) return workDeckStand;
  if (work?.braked && end > 0) return point(2.5, 1.3, 0.725);
  return cab && end > 0 ? shelterStand(x) : wagonStepAnchor(end, x, end);
}

const saxonIronColors = new Map([
  [0x984b3d, 0x684136],
  [0x773b30, 0x4e3028],
  [0x803e32, 0x553629],
  [0x823c30, 0x59382e],
  [0x77382e, 0x4e3028],
  [0x914337, 0x614033],
  [0xb76455, 0x875745],
  [0xa35042, 0x754836],
  [0xc07b61, 0x97644f],
]);
function saxonIron(p: Part): Part {
  return {
    ...p,
    shapes: p.shapes.map((shape) => {
      const color = saxonIronColors.get(shape.color);
      return color === undefined ? shape : { ...shape, color };
    }),
  };
}

function kmPlate(
  number: string,
  shift: number,
  height: number,
  late: boolean,
): WagonPlate {
  return {
    x: shift - 1.71,
    reverseX: shift + 1.71,
    y: 1.529,
    z: height - 0.217,
    height: late ? 0 : 0.207,
    mark: late ? null : 'sachsen',
    caption: {
      district: '',
      lines: late ? ['Sachsen', number, 'Km'] : [number, 'Km'],
      size: 0.11,
    },
  };
}
