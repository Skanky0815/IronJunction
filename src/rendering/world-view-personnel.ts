import { isHrmzVehicle } from './hrmz-vehicle';
import { hrmzEndPose } from './hrmz-track-pair';
import type { Container } from 'pixi.js';
import { personnelDrawing } from './personnel-drawing';
import type { FrameDraw } from './world-view-overlays';
import type { Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { vehiclePoses } from '../simulation/track';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { PlacedPart } from './modular/assembly';
import { pushedShunter } from './personnel-rules';
import {
  wagonPersonnelAnchor,
  hasWagonPersonnel,
} from './personnel-wagon-anchors';
import { locomotivePersonnel } from './personnel-engine-mounts';
import { mountedShunter } from './personnel-mounts';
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
  const visible: string[] = [];
  frame.element.dataset.crewedLocomotives = drawCrews(frame, pool, poses).join(
    ',',
  );
  for (const c of s.consists) {
    const mark = pushedShunter(s, c),
      v = mark && s.vehicles[mark.vehicleId];
    const pose = mark && poses.get(mark.vehicleId);
    if (!mark || !v || !pose || !hasWagonPersonnel(v)) continue;
    const mount = isHrmzVehicle(v) ? hrmzEndPose(s, v, mark.end) : pose;
    placePersonnel(pool, v, mount, `shunter:${mark.end}`, () =>
      shunterParts(v, mark.end),
    );
    visible.push(`${c.id}:${v.id}:${mark.end}`);
  }
  pool.sweep((object) => !!s.vehicles[object.label]);
  frame.element.dataset.shunters = visible.join(',');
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
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : pose.angle;
  const object = pool.take(
    `${v.id}:${mode}`,
    `${v.model}:${v.length}:${v.brakeCab}:${angle}`,
    () => personnelDrawing(parts(), angle, v.id),
  );
  object.position.set(pose.x, pose.y);
  if (gpu) turnObject(object, pose.angle);
}

function drawCrews(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Map<string, Pose>,
) {
  const visible: string[] = [];
  for (const [id, pose] of poses) {
    const v = frame.s.vehicles[id];
    if (
      ![
        'Preußische T 3',
        'Preußische T 11',
        'Preußische G 8.1',
        'Preußische P 8',
      ].includes(v.model)
    )
      continue;
    const component = ['Preußische G 8.1', 'Preußische P 8'].includes(v.model);
    const engine = component
      ? vehiclePartPoses(frame.s, id).find((p) => p.partId === 'engine')!
      : pose;
    placePersonnel(pool, v, engine, 'crew', () =>
      locomotivePersonnel(v, component),
    );
    visible.push(id);
  }
  return visible;
}
