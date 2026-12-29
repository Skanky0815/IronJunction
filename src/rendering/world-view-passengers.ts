import type { Container } from './scene';
import type { FrameDraw } from './world-view-overlays';
import type { DisplayPool } from './display-pool';
import type { renderVehiclePoses } from './render-vehicle-poses';
import { setVehicleHeight } from './vehicle-height';
import { personnelDrawing } from './personnel-drawing';
import { BED_TOP, RAIL_LEVEL } from './track-style';
import { gpuLift } from './gpu/gpu-routing';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { stationPopulation } from './station-passenger-plan';
import { stationPeople } from './station-passenger-model';
import { vehicleEntry } from './vehicle-catalog';
import type { Seating } from './seat-passengers';
export function drawWorldPassengers(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: ReturnType<typeof renderVehiclePoses>,
  layout = frame.s.network,
) {
  drawStationPassengers(frame, pool, layout);
  let count = 0;
  for (const pose of poses) {
    const v = frame.s.vehicles[pose.id];
    const seating = vehicleEntry(v)?.seating;
    if (pose.offstage || !seating) continue;
    const guests = seating.count(v);
    count += guests;
    const angle = gpuActive() ? 0 : pose.angle;
    const object = pool.take(
      v.id,
      `${v.model}/${v.length}/${guests}/${angle}`,
      () => coachDrawing(v, seating, guests, angle),
    );
    object.position.set(pose.x, pose.y);
    if (gpuActive()) turnObject(object, pose.angle);
    setVehicleHeight(object, pose.trackHeight, pose.pitch);
  }
  frame.element.dataset.coachPassengers = String(count);
  pool.sweep((object) => !!frame.s.vehicles[object.label]);
}

const stationModels = new WeakMap<
  FrameDraw['s']['network'],
  { key: string; base: number; model: ReturnType<typeof stationPeople> }
>();
function stationModel(s: FrameDraw['s'], layout: FrameDraw['s']['network']) {
  const population = stationPopulation(s);
  let entry = stationModels.get(layout);
  if (entry?.key !== population.key) {
    const { count, seed } = population;
    entry = {
      key: population.key,
      base: BED_TOP,
      model: stationPeople(layout, count, seed),
    };
    stationModels.set(layout, entry);
  }
  return { seed: population.seed, model: entry.model, base: entry.base };
}

function drawStationPassengers(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  layout: FrameDraw['s']['network'],
) {
  const { seed, model, base } = stationModel(frame.s, layout);
  for (const person of model.people)
    pool.take(`station:${person.id}`, `${seed}/${person.id}`, () =>
      gpuLift(base, () =>
        personnelDrawing(person.parts(), 0, `station:${person.id}`),
      ),
    );
  frame.element.dataset.waitingPassengers = String(model.standing);
  frame.element.dataset.seatedBenchPassengers = String(model.seated);
  frame.element.dataset.stationMasters = model.people.length ? '1' : '0';
}

function coachDrawing(
  v: FrameDraw['s']['vehicles'][string],
  seating: Seating,
  guests: number,
  angle: number,
) {
  return gpuLift(RAIL_LEVEL, () =>
    personnelDrawing(seating.parts(v, guests), angle, v.id),
  );
}
