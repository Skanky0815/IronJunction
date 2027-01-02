import { flock } from './wagon-livestock';
import { saxA8Style } from '../shared/saxon-a8';
import { g10BrakeCab } from './g10-brake-cab';
import { g10StairStand } from './g10-cab-access';
import { g10EndWall } from './g10-end-walls';
import type { GameState, Vehicle } from '../shared/types';
import { wagonClasses } from '../simulation/wagon-classes';
import {
  point,
  placeAssembly,
  project,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { endFittings, wagonFrameEnd } from './goods-wagon-frame';
import { wagonStepAnchor } from './goods-wagon-steps';
import { ownedPlate } from './goods-wagon-plates';
import { bogieTrackPose } from './cc-track-pose';
import { box, tube } from './platform-primitives';
import { RAIL_LEVEL } from './track-style';
import type { VehicleHit } from './vehicle-catalog';
import {
  a8Part,
  a8End,
  a8Roof,
  a8Side,
  boardX,
  doorOrigin,
  a8Lamp,
} from './a8-body';
import {
  decks,
  sides,
  sideHatches,
  restingA8,
  type A8Motion,
} from './a8-hatches';
export const a8Class = (cab: boolean) =>
  wagonClasses.find((c) => c.key === (cab ? 'vcab' : 'v'))!;
const plain = a8Class(false),
  braked = a8Class(true);
function dimensions(cab: boolean) {
  const half = (cab ? braked.length : plain.length) / 2 - 0.65;
  const shift = cab ? -0.35 : 0;
  return {
    half,
    shift,
    body: half + shift,
    cabOffset: half - wagonFrameEnd(1, true),
  };
}
const axle = (plain.axleBase ?? 4) / 2;
import { GOE_V } from '../shared/regional-studies';
export const isA8 = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' &&
  (v.model === GOE_V ||
    v.model === plain.model ||
    v.model === braked.model ||
    !!saxA8Style(v.model));
export const a8TrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, axle);

function bodyAnchors(body: number, shift: number, motion: A8Motion) {
  const offset = (p: Vec3) => point(p.x + shift, p.y, p.z);
  return [
    ...sides.flatMap((s) =>
      sideHatches(s, body).map(({ id, origin }) => [id, offset(origin)]),
    ),
    ...decks.flatMap((z, i) => [
      ['cargo:' + i, point(shift, 0, z)],
      ...sides.map((s) => [
        'door:' + s + ':' + i,
        offset(doorOrigin(s, z, motion.door)),
      ]),
    ]),
  ];
}

export function a8Anchors(
  cab = false,
  motion = restingA8,
): Record<string, Vec3> {
  const { half, shift, body } = dimensions(cab);
  const offset = (p: Vec3) => point(p.x + shift, p.y, p.z);
  return Object.fromEntries([
    ...bodyAnchors(body, shift, motion),
    ...sides.flatMap((e) => [
      ['axle:' + e, point(e * axle, 0, 0.5)],
      ['coupling:' + e, point(e * (half + 0.45), 0, 1.04)],
      ['couplingTrigger:' + e, point(e * (half + 0.65), 0, 1.04)],
      ['tail:round:' + e, point(e * (half + 0.53), -e * 0.875, 1.1)],
      [
        'shunter:' + e,
        cab && e > 0 ? g10StairStand(1, half) : wagonStepAnchor(e, e * half),
      ],
      ...sides.flatMap((s) => [
        ['wheel:' + e + ':' + s, point(e * axle, s * 0.75)],
        ['buffer:' + e + ':' + s, point(e * (half + 0.65), s * 0.875, 1.04)],
        ['tail:' + e + ':' + s, offset(a8Lamp(e, s, body))],
      ]),
    ]),
  ]);
}

function frame(cab: boolean) {
  const { half } = dimensions(cab);
  return [
    ...wagonRunningGear(2 * axle, cab).map((p) =>
      a8Part(p.id.slice(4), p.shapes, p.origin),
    ),
    ...sides.map((e) =>
      a8Part(
        'end:' + e,
        endFittings(e, cab && e > 0, true, { x: 0.06, y: 1.32 }),
        point(e * half),
      ),
    ),
    a8Part(
      'frame',
      sides.flatMap((s) => [
        box(-half, s * 1.14 - 0.065, 0.94, half * 2, 0.13, 0.26, 0x343834),
        box(-half, s * 1.14 - 0.095, 0.92, half * 2, 0.19, 0.04, 0x494941),
        box(s * axle - 0.055, -1.23, 1.04, 0.11, 2.46, 0.15, 0x42483b),
      ]),
    ),
  ];
}

function cabParts() {
  const { cabOffset } = dimensions(true);
  return g10BrakeCab().map((p) => ({
    ...p,
    id: 'v:' + p.id.slice(4),
    parent: 'v',
    origin: point(p.origin.x + cabOffset, p.origin.y, p.origin.z),
  }));
}

function cabWall(half: number) {
  return a8Part(
    'endWall:1',
    [
      ...g10EndWall(1, true),
      ...sides.map((s) =>
        tube(point(4.09, s * 1.28, 3.12), a8Lamp(1, s, 4.03), 0.032, 0x393a34),
      ),
    ],
    point(half - 4.03),
  );
}

function bodyParts(cab: boolean, motion: A8Motion) {
  const { body, shift } = dimensions(cab);
  return [
    ...decks.map((z, i) =>
      a8Part('floor:' + i, [
        box(
          -body,
          -1.35,
          z - 0.09,
          2 * body - (cab && i ? 0.4 : 0),
          2.7,
          0.09,
          0x69513c,
          'wagonInteriorWood',
        ),
      ]),
    ),
    ...sides.flatMap((s) => a8Side(s, body, motion)),
    a8End(-1, body),
    cab ? cabWall(body) : a8End(1, body),
    a8Roof(body, cab),
  ].map((p) => ({
    ...p,
    origin: point(p.origin.x + shift, p.origin.y, p.origin.z),
  }));
}

function regionalPaint(parts: Part[], model: string) {
  const style = saxA8Style(model);
  if (model === GOE_V)
    return parts.map((part) => ({
      ...part,
      shapes: part.shapes.map((s) =>
        s.material === 'wagonWood' ||
        s.color === 0x82412c ||
        s.color === 0x904933
          ? { ...s, color: s.color === 0x82412c ? 0x73352a : 0x934939 }
          : s,
      ),
    }));
  if (!style) return parts;
  const dark = style.key === 'saxV87';
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) => {
      if (shape.material === 'wagonCabWood' || shape.color === 0x734936)
        return { ...shape, color: dark ? 0x50342b : 0x643a2c };
      if (shape.color === 0x82412c || shape.color === 0x904933)
        return { ...shape, color: dark ? 0x59392c : 0x6a3b2b };
      if (shape.material === 'wagonWood' && shape.color !== 0x783c29)
        return { ...shape, color: dark ? 0x624033 : 0x74412f };
      return shape;
    }),
  }));
}
export function placedA8(
  cab = false,
  yaw = 0,
  motion = restingA8,
  model = '',
  loaded = false,
) {
  const parts = [
    {
      id: 'v',
      origin: point(),
      yaw,
      anchors: a8Anchors(cab, motion),
      shapes: [],
    },
    ...frame(cab),
    ...bodyParts(cab, motion),
    ...(loaded ? flock(dimensions(cab).shift) : []),
    ...(cab ? cabParts() : []),
  ];
  return placeAssembly({ id: 'v', parts: regionalPaint(parts, model) }, {});
}

export function a8Plates(
  v: Partial<Pick<Vehicle, 'number' | 'administration' | 'brakeCab'>>,
) {
  const { body, shift } = dimensions(!!v.brakeCab);
  const x = boardX(body);
  return [
    ownedPlate(
      {
        x: shift - x,
        reverseX: shift + x,
        y: 1.416,
        z: 2.035,
        height: 0.255,
        mark: 'preussen',
        caption: {
          district: v.number?.match(/^[^0-9]+/)?.[0].trim() || 'Altona',
          lines: [
            v.number?.match(/\d[\d ]*$/)?.[0] ?? '18241',
            v.brakeCab ? 'Vemgz' : 'Venmz',
          ],
          size: 0.118,
        },
      },
      v.administration,
    ),
  ];
}

export function a8Bounds(v: Vehicle, angle: number, lift = 0) {
  const { half, body, shift } = dimensions(v.brakeCab);
  const corners = [
    [half + 0.65, 1.07, 1.04],
    [axle, 0.82, 0],
    [half + 0.46, 1.37, 0.55],
    [body + 0.14, 1.52, 3.37, shift],
    [body + 0.14, 0, 3.67, shift],
    [half, 1.43, 1.2],
    [0.8, 1.6, 1.3],
  ];
  if (v.brakeCab) corners.push([0.63, 0.79, 4.35, half - 0.54]);
  const pts = corners.flatMap(([x, y, z, center = 0]) => {
    const h = project(point(0, 0, z + lift)),
      o = transform(point(h.x, h.y), point(), -angle);
    return sides.map((e) => point(o.x + center + e * x, o.y + e * y));
  });
  return {
    rotation: angle,
    left: Math.min(...pts.map((p) => p.x)),
    right: Math.max(...pts.map((p) => p.x)),
    top: Math.min(...pts.map((p) => p.y)),
    bottom: Math.max(...pts.map((p) => p.y)),
  };
}

export const containsA8: VehicleHit = (v, pose, p, padding) => {
  const q = transform(point(p.x - pose.x, p.y - pose.y), point(), -pose.angle);
  const b = a8Bounds(v, pose.angle, RAIL_LEVEL);
  return (
    q.x >= b.left - padding &&
    q.x <= b.right + padding &&
    q.y >= b.top - padding &&
    q.y <= b.bottom + padding
  );
};
