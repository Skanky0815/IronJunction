import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { p42Models } from '../shared/p42-family';
import { p8Models } from '../shared/p8-geometry';
import {
  earlyModels,
  earlyTypes,
  modelRailways,
  g12Model,
} from '../shared/g12-family';
import { locomotiveClasses } from '../simulation/locomotive-classes';
import { finishedLocomotive } from '../simulation/finished-vehicles';
import { trainBrakemen } from '../simulation/train-brakemen';
import { vehicleBrakemanParts, vehicleBrakemanPose } from './vehicle-brakeman';
import type { Container } from './scene';
import type { FrameDraw } from './world-view-overlays';
import type { DisplayPool } from './display-pool';
import type { vehiclePoses } from '../simulation/track';
import { renderPartPoses } from './vehicle-grade';
import { locomotivePersonnel } from './personnel-engine-mounts';
import { crewToward, forgetCrews } from './crew-direction';
import { placePersonnel, type Pose } from './personnel-place';
import { drawShunters } from './world-view-shunters';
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
      placePersonnel(
        pool,
        vehicle,
        { ...pose, ...mount },
        `brakeman:${toward}`,
        () => vehicleBrakemanParts(vehicle, toward),
      );
      visible.push(id);
    }
  return visible;
}

const COMPONENT_CREW = [
  'Preußische G 7.1',
  'Preußische G 7.2',
  'Preußische G 7.3',
  'Preußische G 8.2',
  'Preußische G 8.3',
  'Preußische G 9',
  'Preußische G 8',
  'Preußische G 8.1',
  'Elsaß-Lothringische G 8.1',
  'Mecklenburgische G 8.1',
  ...Object.values(p8Models),
  XVIIIH.model,
  BAY55.model,
  G34H.model,
  P35N.model,
  'Bayerische S 3/6',
  'Preußische S 9',
  'Preußische P 3.1',
  'Mecklenburgische P 3.1',
  'Preußische G 1',
  'Preußische G 2',
  'Preußische G 4.1',
  'Preußische G 4.2',
  'Preußische G 4.3',
  'Preußische G 5.1',
  'Preußische G 5.4',
  'Preußische P 1',
  'Preußische P 2',
  'Mecklenburgische P 2',
  'Preußische P 3.2',
  'Preußische S 1',
  'Preußische S 3',
  'Elsaß-Lothringische S 3',
  'Elsaß-Lothringische S 4',
  'Preußische S 4',
  ...Object.values(p42Models),
  'Sächsische VIII V1',
  'Preußische S 2',
  'Preußische S 7',
  'Preußische P 7',
  'Preußische P 10',
  'Preußische P 6',
  'Sächsische XII H2',
  'Preußische P 4.1',
  'Oldenburgische P 4.1',
  'Oldenburgische S 5.2',
  'Oldenburgische S 3',
  'Preußische S 5.2',
  'Preußische S 6',
  'Preußische S 10',
  'Preußische S 10.2',
  'Preußische S 10.1',
  'Elsaß-Lothringische S 10.1',
  'Elsaß-Lothringische S 10.1 von Borries',
  'Preußische S 5.1',
  'Elsaß-Lothringische S 5',
  'Preußische G 3',
  'Elsaß-Lothringische G 3',
  'Mecklenburgische G 3',
  'Preußische G 10',
  'Elsaß-Lothringische G 10',
  ...earlyModels.map((k) => earlyTypes[k].model),
  ...modelRailways.map(g12Model),
];
const CREWED = new Set(
  locomotiveClasses.filter(finishedLocomotive).map((c) => c.model),
);

function crewAnchor(
  frame: FrameDraw,
  id: string,
  pose: Pose,
  component: boolean,
) {
  return component
    ? renderPartPoses(frame.s, id).find((p) => p.partId === 'engine')!
    : pose;
}
function drawCrews(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Map<string, Pose>,
) {
  const visible: string[] = [],
    facing: string[] = [];
  const occupied = frame.s.consists.find((c) => c.cab)?.cab?.locomotiveId;
  for (const [id, pose] of poses) {
    const player = id === occupied;
    if (player && frame.props.cabLook) continue;
    const v = frame.s.vehicles[id];
    if (!CREWED.has(v.model)) continue;
    const component = COMPONENT_CREW.includes(v.model);
    const toward = crewToward(frame.s, id);
    facing.push(`${id}:${toward}`);
    placePersonnel(
      pool,
      v,
      crewAnchor(frame, id, pose, component),
      'crew',
      () => locomotivePersonnel(v, component, toward, player),
      player ? 'fireman' : toward,
    );
    visible.push(id);
  }
  frame.element.dataset.crewFacing = facing.join(',');
  return visible;
}
