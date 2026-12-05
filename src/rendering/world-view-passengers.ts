import type { Container } from 'pixi.js';
import type { FrameDraw } from './world-view-overlays';
import type { DisplayPool } from './display-pool';
import type { vehiclePoses } from '../simulation/track';
import { personnelDrawing } from './personnel-drawing';
import { BED_TOP, RAIL_LEVEL } from './track-style';
import { gpuLift } from './gpu/gpu-routing';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { isCompartmentCoach } from './compartment-coach-vehicle';
import {
  stationPopulation,
  coachPassengerCount,
} from './station-passenger-plan';
import { stationPassengerParts } from './station-passenger-model';
import { coachPassengerParts } from './coach-passenger-model';
export function drawWorldPassengers(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: ReturnType<typeof vehiclePoses>,
) {
  drawStationPassengers(frame, pool);
  let count = 0;
  for (const pose of poses) {
    const v = frame.s.vehicles[pose.id];
    if (pose.offstage || !isCompartmentCoach(v)) continue;
    const guests = coachPassengerCount(v);
    count += guests;
    const angle = gpuActive() ? 0 : pose.angle;
    const object = pool.take(
      v.id,
      `${v.model}/${v.length}/${guests}/${angle}`,
      () => coachDrawing(v.length, guests, v.id, angle),
    );
    object.position.set(pose.x, pose.y);
    if (gpuActive()) turnObject(object, pose.angle);
  }
  frame.element.dataset.coachPassengers = String(count);
  pool.sweep((object) => !!frame.s.vehicles[object.label]);
}

function drawStationPassengers(frame: FrameDraw, pool: DisplayPool<Container>) {
  const population = stationPopulation(frame.s);
  pool.take('station', population.key, () => {
    const model = stationPassengerParts(
      frame.s.network,
      population.count,
      population.seed,
    );
    frame.element.dataset.waitingPassengers = String(model.standing);
    frame.element.dataset.seatedBenchPassengers = String(model.seated);
    frame.element.dataset.stationMasters = '1';
    return gpuLift(BED_TOP, () => personnelDrawing(model.parts, 0, 'station'));
  });
}

function coachDrawing(
  length: number,
  guests: number,
  id: string,
  angle: number,
) {
  return gpuLift(RAIL_LEVEL, () =>
    personnelDrawing(coachPassengerParts(length, guests, id), angle, id),
  );
}
