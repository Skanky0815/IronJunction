import { topfSpec } from '../shared/topf';
import { topfTrackPose } from './topf-vehicle';
import { incline } from './vehicle-grade';
import { BAY243 } from '../shared/bay243';
import { bogieTrackPose } from './cc-track-pose';
import { isBeerWagon, beerTrackPose } from './beer-wagon-vehicle';
import { isFischwagen, fischwagenTrackPose } from './fischwagen-vehicle';
import { isA8, a8TrackPose } from './a8-model';
import { isOt, otTrackPose } from './ot-model';
import { rideStyle } from './shunter-ride';
import { isShortWagon, shortTrackPose } from './short-wagon';
import { isNm, nmTrackPose } from './nm-vehicle';
import { isKessel, kesselTrackPose } from './kessel-model';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { Consist, GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { FrameDraw } from './world-view-overlays';
import { isGmlVehicle, gmlTrackPose } from './gml-vehicle';
import { isIic13Vehicle, iic13TrackPose } from './iic13-vehicle';
import { isPfwVehicle, pfwTrackPose } from './pfw-vehicle';
import { isSsmlVehicle, ssmlTrackPose } from './ssml-vehicle';
import { isFlatWagonVehicle } from './flat-wagon-vehicle';
import { flatWagonTrackPose } from './flat-wagon-track-pose';
import { isHrmzVehicle } from './hrmz-vehicle';
import { hrmzEndPose } from './hrmz-track-pair';
import { locoSlotFrame, shunterAnchor } from './shunter-anchors';
import { personnelGrabRail } from './personnel-mounts';
import { point, transform } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { rigParts } from './personnel-rig';
import { gpuActive, gpuLift } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { poseAssembly } from './gpu/gpu-pose';
import { BED_TOP, RAIL_LEVEL } from './track-style';
import { placePersonnel, type Pose } from './personnel-place';
import {
  alongVehicle,
  ridingSpot,
  shunterSpot,
  type Face,
  type ShunterSpot,
} from './shunter-spot';

type Ground = Extract<ShunterSpot, { kind: 'ground' }>;
const GROUND = BED_TOP - RAIL_LEVEL;

function shunterMount(s: GameState, v: Vehicle, end: -1 | 1, pose: Pose) {
  if (v.model === BAY243.model)
    return bogieTrackPose(s, v, BAY243.axleBase / 2);
  if (isA8(v)) return a8TrackPose(s, v);
  if (isOt(v)) return otTrackPose(s, v);
  if (isBeerWagon(v)) return beerTrackPose(s, v);
  if (isFischwagen(v)) return fischwagenTrackPose(s, v);
  if (isNm(v)) return nmTrackPose(s, v);
  if (isShortWagon(v)) return shortTrackPose(s, v);
  if (topfSpec(v.model)) return topfTrackPose(s, v);
  if (isKessel(v)) return kesselTrackPose(s, v);
  return isGmlVehicle(v)
    ? gmlTrackPose(s, v)
    : isIic13Vehicle(v)
      ? iic13TrackPose(s, v)
      : isPfwVehicle(v)
        ? pfwTrackPose(s, v)
        : isSsmlVehicle(v)
          ? ssmlTrackPose(s, v)
          : isFlatWagonVehicle(v)
            ? flatWagonTrackPose(s, v)
            : isHrmzVehicle(v)
              ? hrmzEndPose(s, v, end)
              : pose;
}

function groundSide(s: GameState, spot: Ground) {
  const v = s.vehicles[spot.vehicleId];
  const stand = shunterAnchor(v, spot.end, spot.y);
  return (stand && stand.y < 0 ? -1 : 1) * v.facing;
}

function faceAngle(face: Face, facing: number, ySign: number) {
  if (face === 'in') return ySign > 0 ? -Math.PI / 2 : Math.PI / 2;
  return -face * facing > 0 ? 0 : Math.PI;
}

function groundFacing(spot: Ground, facing: number, ySign: number) {
  const a = faceAngle(spot.face.from, facing, ySign),
    b = faceAngle(spot.face.to, facing, ySign);
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * spot.face.t;
}

function groundPose(
  s: GameState,
  c: Consist,
  spot: Ground,
  poses: Map<string, Pose>,
): Pose | null {
  const ref = alongVehicle(s, c, spot.along),
    pose = poses.get(ref.id);
  if (!pose) return null;
  const facing = s.vehicles[ref.id].facing;
  const ySign = groundSide(s, spot) * facing,
    y = ySign * spot.lateral;
  const cos = Math.cos(pose.angle),
    sin = Math.sin(pose.angle);
  return {
    x: pose.x + cos * ref.localX - sin * y,
    y: pose.y + sin * ref.localX + cos * y,
    trackHeight: incline(pose, ref.localX, 0).z,
    angle: pose.angle + groundFacing(spot, facing, ySign),
  };
}

function rigObject(id: string) {
  const object = new Container({ label: id });
  object.addChild(new ModelLayer());
  return object;
}

const lastRig = new WeakMap<Container, string>();

function paintRig(
  object: Container,
  spot: Ground,
  angle: number,
  ground: number,
) {
  const g = object.children[0] as ModelLayer;
  if (gpuActive()) {
    const key = ground + '/' + JSON.stringify(spot.rig);
    if (lastRig.get(object) !== key) {
      lastRig.set(object, key);
      const parts = rigParts(spot.rig, ground);
      gpuLift(RAIL_LEVEL, () => {
        if (!poseAssembly(g, parts, {}))
          paintAssemblyParts(g, parts, true, {}, true, false);
      });
    }
    turnObject(object, angle);
    return;
  }
  const turned = rigParts(spot.rig, ground).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
  paintAssemblyParts(g, turned, true, {}, true, false);
}

function drawGrabRail(
  pool: DisplayPool<Container>,
  s: GameState,
  spot: ShunterSpot,
  pose: Pose,
) {
  const v = s.vehicles[spot.vehicleId],
    stand = shunterAnchor(v, spot.end);
  if (!stand || v.kind === 'locomotive' || rideStyle(v, spot.end) !== 'side')
    return;
  const mount = shunterMount(s, v, spot.end, pose);
  const angle = stand.y < 0 ? Math.PI : 0;
  placePersonnel(pool, v, { ...pose, ...mount }, `grab:${spot.end}`, () => [
    personnelGrabRail(stand, angle),
  ]);
}

function slotFrame(s: GameState, v: Vehicle, end: 1 | -1, pose: Pose) {
  if (v.kind === 'locomotive') return locoSlotFrame(s, v, pose, end);
  return { pose: shunterMount(s, v, end, pose), dx: 0 };
}

function stepPoint(s: GameState, spot: Ground, poses: Map<string, Pose>) {
  const v = s.vehicles[spot.vehicleId],
    pose = poses.get(v.id),
    stand = shunterAnchor(v, spot.end, spot.y);
  if (!pose || !stand) return null;
  const { pose: mount, dx } = slotFrame(s, v, spot.end, pose);
  const { x, z } = incline({ ...pose, ...mount }, stand.x + dx, stand.z),
    cos = Math.cos(mount.angle),
    sin = Math.sin(mount.angle);
  return {
    x: mount.x + cos * x - sin * stand.y,
    y: mount.y + sin * x + cos * stand.y,
    z,
    angle: mount.angle + faceAngle('in', v.facing, stand.y),
  };
}

function climbed(
  s: GameState,
  spot: Ground,
  poses: Map<string, Pose>,
  at: Pose,
) {
  const top = spot.step > 0 ? stepPoint(s, spot, poses) : null;
  const ground = GROUND + (at.trackHeight ?? 0);
  if (!top) return { ...at, z: ground };
  const k = spot.step;
  return {
    x: at.x + (top.x - at.x) * k,
    y: at.y + (top.y - at.y) * k,
    angle:
      at.angle +
      k *
        Math.atan2(
          Math.sin(top.angle - at.angle),
          Math.cos(top.angle - at.angle),
        ),
    z: ground + (top.z - ground) * k,
  };
}

function drawGround(
  pool: DisplayPool<Container>,
  s: GameState,
  c: Consist,
  spot: Ground,
  poses: Map<string, Pose>,
) {
  const flat = groundPose(s, c, spot, poses);
  if (!flat) return false;
  const at = climbed(s, spot, poses, flat);
  const object = pool.take(`${spot.vehicleId}:shunter-rig`, 'rig', () =>
    gpuLift(RAIL_LEVEL, () => rigObject(spot.vehicleId)),
  );
  object.position.set(at.x, at.y);
  paintRig(object, spot, at.angle + (spot.rig.yaw ?? 0), at.z);
  return true;
}

export function drawShunters(
  frame: Pick<FrameDraw, 's'>,
  pool: DisplayPool<Container>,
  poses: Map<string, Pose>,
) {
  const s = frame.s,
    visible: string[] = [];
  for (const c of s.consists) {
    if (c.service?.kind === 'smokebox' || c.service?.kind === 'repair')
      continue;
    const spot = shunterSpot(s, c),
      v = spot && s.vehicles[spot.vehicleId],
      pose = spot && poses.get(spot.vehicleId);
    if (!spot || !v || !pose || !shunterAnchor(v, spot.end, spot.y)) continue;
    const figure = spot.kind === 'mounted' ? ridingSpot(s, c, spot) : spot;
    if (!drawGround(pool, s, c, figure, poses)) continue;
    drawGrabRail(pool, s, spot, pose);
    visible.push(
      `${c.id}:${v.id}:${spot.end}${spot.kind === 'ground' ? `:${spot.pose}` : ''}`,
    );
  }
  return visible;
}
