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
import { ends, hopper, otLoad, part } from './ot-body';
import { otDimensions as g } from './ot-geometry';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { endFittings } from './goods-wagon-frame';
import { wagonStepAnchor } from './goods-wagon-steps';
import { ownedPlate } from './goods-wagon-plates';
import { bogieTrackPose } from './cc-track-pose';
import { box, tube } from './platform-primitives';
import { RAIL_LEVEL } from './track-style';
import type { VehicleHit } from './vehicle-catalog';

export const otClass = wagonClasses.find((c) => c.key === 'ot')!;
const { axle, half, top } = g;
export const isOt = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && v.model === otClass.model;
export const otTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, axle);
type Ot = Partial<
  Pick<Vehicle, 'load' | 'cargo' | 'capacity' | 'number' | 'administration'>
>;
const lamp = (e: number, s: number) =>
  point(e * (g.rimX - 0.12), s * (g.rimY + 0.08), g.top + 0.12);

export function otAnchors(): Record<string, Vec3> {
  const { floor, flapXs, pitch } = g;
  return Object.fromEntries([
    ['cargo', point(0, 0, floor)],
    ...flapXs.flatMap((x, i) => [
      ['pivot:' + i, point(x, 0, floor)],
      ['outlet:' + i, point(x + pitch / 2, 0, floor)],
    ]),
    ...ends.flatMap((e) => [
      ['axle:' + e, point(e * axle, 0, 0.5)],
      ['coupling:' + e, point(e * (half + 0.45), 0, 1.04)],
      ['couplingTrigger:' + e, point(e * (half + 0.65), 0, 1.04)],
      ['tail:round:' + e, point(e * (half + 0.53), -e * 0.875, 1.1)],
      ['shunter:' + e, wagonStepAnchor(e, e * half)],
      ...ends.flatMap((s) => [
        ['wheel:' + e + ':' + s, point(e * axle, s * 0.75)],
        ['buffer:' + e + ':' + s, point(e * (half + 0.65), s * 0.875, 1.04)],
        ['tail:' + e + ':' + s, lamp(e, s)],
      ]),
    ]),
  ]);
}

function girder(s: number) {
  const { baseX } = g;
  const y = s * 1.1;
  return [
    box(-half, y - 0.06, 0.94, half * 2, 0.12, 0.24, 0x303437),
    ...[0.92, 1.16].map((z) =>
      box(-half, y - 0.095, z, half * 2, 0.19, 0.045, 0x46494a),
    ),
    box(s * (baseX + 0.08) - 0.08, -1.19, 1.02, 0.16, 2.38, 0.19, 0x35383a),
    ...ends.flatMap((e) => supports(e, s, y)),
  ];
}
function supports(e: number, s: number, y: number) {
  const { post, rimX, rimY, top, rise, floor, widthAt, lengthAt } = g;
  const t = (1.16 - g.baseY) / (rimY - g.baseY);
  const z = floor + t * rise;
  return [
    tube(
      point(e * lengthAt(t), y, 1.2),
      point(e * lengthAt(t), s * widthAt(t), z),
      0.065,
      0x70342a,
    ),
    tube(
      point(e * post, y, 1.2),
      point(e * post, s * 1.16, z),
      0.061,
      0x833e2e,
    ),
    tube(
      point(e * (rimX - 0.12), s * (rimY - 0.07), top - 0.1),
      lamp(e, s),
      0.035,
      0x393a39,
    ),
  ];
}

function frame() {
  return [
    part('frame', ends.flatMap(girder)),
    ...ends.map(endBeam),
    ...wagonRunningGear(g.axleBase, false).map((p) =>
      part(p.id.slice(4), p.shapes, p.origin),
    ),
  ];
}

export function otPlates(v: Ot) {
  const { widthAt, rise, floor } = g;
  const x = 1.06;
  return [
    ownedPlate(
      {
        x: -x,
        reverseX: x,
        y: widthAt(0.876),
        z: floor + rise * 0.876,
        height: 0.21,
        slope: (g.rimY - g.baseY) / rise,
        mark: 'preussen',
        caption: {
          district: 'Saarbrücken',
          lines: [v.number?.match(/\d[\d ]*$/)?.[0] ?? '58160', 'Ot'],
          size: 0.128,
        },
      },
      v.administration,
    ),
  ];
}

export function placedOt(v: Ot, yaw = 0, open = 0) {
  const fill = Math.min(
    1,
    Math.max(0, (v.load ?? 0) / (v.capacity || otClass.capacity)),
  );
  const parts: Part[] = [
    { id: 'ot', origin: point(), yaw, anchors: otAnchors(), shapes: [] },
    ...frame(),
    ...hopper(fill ? 0 : open),
    ...otLoad(fill, v.cargo ?? ''),
  ];
  return placeAssembly({ id: 'ot', parts }, {});
}

export function otBounds(v: Ot, angle: number, lift = 0) {
  const corners = [
    [half + 0.65, 1.07, 1.04],
    [axle, 0.82, 0],
    [half + 0.46, 1.37, 0.55],
    [g.rimX + 0.07, g.rimY + 0.12, top + 0.12],
    [half, 1.25, 1.82],
  ];
  if (v.load) corners.push([1, 0.45, top + 0.25]);
  const pts = corners.flatMap(([x, y, z]) => {
    const h = project(point(0, 0, z + lift)),
      o = transform(point(h.x, h.y), point(), -angle);
    return ends.map((e) => point(o.x + e * x, o.y + e * y));
  });
  return {
    rotation: angle,
    left: Math.min(...pts.map((p) => p.x)),
    right: Math.max(...pts.map((p) => p.x)),
    top: Math.min(...pts.map((p) => p.y)),
    bottom: Math.max(...pts.map((p) => p.y)),
  };
}

export const containsOt: VehicleHit = (v, pose, p, padding) => {
  const q = transform(point(p.x - pose.x, p.y - pose.y), point(), -pose.angle);
  const b = otBounds(v, pose.angle, RAIL_LEVEL);
  return (
    q.x >= b.left - padding &&
    q.x <= b.right + padding &&
    q.y >= b.top - padding &&
    q.y <= b.bottom + padding
  );
};

function endBeam(e: number) {
  return part(
    'end:' + e,
    [
      ...endFittings(e, false, true, 'none'),
      tube(point(0, e * 1.22, 1.14), point(0, e * 1.22, 1.82), 0.025, 0x38393a),
      tube(
        point(0, e * 1.22, 1.82),
        point(e * 0.13, e * 1.22, 1.82),
        0.025,
        0x38393a,
      ),
      tube(
        point(e * 0.13, e * 1.22, 1.82),
        point(e * 0.13, e * 1.22, 1.42),
        0.025,
        0x38393a,
      ),
    ],
    point(e * half),
  );
}
