import { isGmlVehicle, gmlTrackPose } from './gml-vehicle';
import { isIic13Vehicle, iic13TrackPose } from './iic13-vehicle';
import { isPfwVehicle, pfwTrackPose } from './pfw-vehicle';
import { isSsmlVehicle, ssmlTrackPose } from './ssml-vehicle';
import { isFlatWagonVehicle } from './flat-wagon-vehicle';
import { flatWagonTrackPose } from './flat-wagon-track-pose';
import { isHrmzVehicle } from './hrmz-vehicle';
import { hrmzEndPose } from './hrmz-track-pair';
import { trainBrakemen } from '../simulation/train-brakemen';
import { vehicleBrakemanParts, vehicleBrakemanPose } from './vehicle-brakeman';
import { RAIL_LEVEL } from './track-style';
import type { Container } from 'pixi.js';
import { personnelDrawing } from './personnel-drawing';
import type { FrameDraw } from './world-view-overlays';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { vehiclePoses } from '../simulation/track';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { gpuActive, gpuLift } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { PlacedPart } from './modular/assembly';
import { pushedShunter } from './personnel-rules';
import {
  wagonPersonnelAnchor,
  hasWagonPersonnel,
} from './personnel-wagon-anchors';
import { locomotivePersonnel } from './personnel-engine-mounts';
import { mountedShunter } from './personnel-mounts';
import { crewToward, forgetCrews } from './crew-direction';
type Pose = { x: number; y: number; angle: number };
export function drawWorldPersonnel(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  vehiclePositions: ReturnType<typeof vehiclePoses>,
) {
  const s = frame.s,
    poses = new Map(
      vehiclePositions.filter((p) => !p.offstage).map((p) => [p.id, p]),
    );
  frame.element.dataset.crewedLocomotives = drawCrews(frame, pool, poses).join(
    ',',
  );
  frame.element.dataset.shunters = drawShunters(frame, pool, poses).join(',');
  frame.element.dataset.brakemen = drawBrakemen(frame, pool, poses).join(',');
  pool.sweep((object) => !!s.vehicles[object.label]);
  forgetCrews(s);
}

function shunterMount(s: GameState, v: Vehicle, end: -1 | 1, pose: Pose) {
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

function drawShunters(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Map<string, Pose>,
) {
  const s = frame.s,
    visible: string[] = [];
  for (const c of s.consists) {
    const mark = pushedShunter(s, c),
      v = mark && s.vehicles[mark.vehicleId];
    const pose = mark && poses.get(mark.vehicleId);
    if (!mark || !v || !pose || !hasWagonPersonnel(v)) continue;
    const mount = shunterMount(s, v, mark.end, pose);
    placePersonnel(pool, v, mount, `shunter:${mark.end}`, () =>
      shunterParts(v, mark.end),
    );
    visible.push(`${c.id}:${v.id}:${mark.end}`);
  }
  return visible;
}

function drawBrakemen(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Map<string, Pose>,
) {
  const visible: string[] = [];
  for (const c of frame.s.consists)
    for (const { vehicleId: id, toward } of trainBrakemen(frame.s, c)) {
      const pose = poses.get(id),
        vehicle = frame.s.vehicles[id];
      if (!pose || !vehicleBrakemanParts(vehicle, toward).length) continue;
      const mount = vehicleBrakemanPose(frame.s, vehicle, pose);
      placePersonnel(pool, vehicle, mount, `brakeman:${toward}`, () =>
        vehicleBrakemanParts(vehicle, toward),
      );
      visible.push(id);
    }
  return visible;
}

function shunterParts(v: Vehicle, end: 1 | -1) {
  const stand = wagonPersonnelAnchor(v, end);
  return stand ? mountedShunter(stand, end) : [];
}
function placePersonnel(
  pool: DisplayPool<Container>,
  v: Vehicle,
  pose: Pose,
  mode: string,
  parts: () => PlacedPart[],
  variant: number = 1,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : pose.angle;
  const object = pool.take(
    `${v.id}:${mode}`,
    `${v.model}:${v.length}:${v.brakeCab}:${angle}:${variant}`,
    () => gpuLift(RAIL_LEVEL, () => personnelDrawing(parts(), angle, v.id)),
  );
  object.position.set(pose.x, pose.y);
  if (gpu) turnObject(object, pose.angle);
}

const COMPONENT_CREW = [
  'Preußische G 8.1',
  'Preußische P 8',
  'Preußische S 9',
  'Preußische G 3',
];
const CREWED = ['Preußische T 3', 'Preußische T 11', ...COMPONENT_CREW];

function drawCrews(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Map<string, Pose>,
) {
  const visible: string[] = [],
    facing: string[] = [];
  for (const [id, pose] of poses) {
    const v = frame.s.vehicles[id];
    if (!CREWED.includes(v.model)) continue;
    const component = COMPONENT_CREW.includes(v.model);
    const engine = component
      ? vehiclePartPoses(frame.s, id).find((p) => p.partId === 'engine')!
      : pose;
    const toward = crewToward(frame.s, id);
    facing.push(`${id}:${toward}`);
    placePersonnel(
      pool,
      v,
      engine,
      'crew',
      () => locomotivePersonnel(v, component, toward),
      toward,
    );
    visible.push(id);
  }
  frame.element.dataset.crewFacing = facing.join(',');
  return visible;
}
