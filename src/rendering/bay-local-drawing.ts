import { white } from './bay-express-lining';
import { point } from './modular/assembly';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import { localCars, type LocalKey, placedLocal } from './bay-local';
import { localKey } from '../shared/bay-local-spec';
import { Container } from './scene';
import { coachMarker } from './world-view-compartment-coach';
import { coachPalette } from './compartment-coach-drawing';
import { mountLocal, updateLocal } from './bay-local-motion';
import { coachPlatformDoors } from './compartment-coach-platform';
import type { WheelPhases } from './wheel-motion';
import type { GameState } from '../shared/types';
import { localPassengers } from './bay-local-interior';
import { personnelDrawing } from './personnel-drawing';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { g10Direction } from './g10-vehicle-layout';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';

export function localLegends(
  car: Container,
  v: LocalKey,
  angle: number,
  flat: boolean,
  number = localCars[v].number,
) {
  const { half } = localCars[v];
  const plate = {
    mark: 'bayern' as const,
    x: 0,
    y: 1.58,
    z: 2.77,
    height: 0.39,
  };
  const labels = wagonLegends(car, angle, flat, plate);
  for (const side of [-1, 1]) {
    const lines: [string, number, number, number][] = [
      [number, 0, 2.414, 0.145],
      ['3', -half * 0.75, 1.51, 0.205],
      [v === 'bcl05' ? '2' : '3', half * 0.75, 1.51, 0.205],
    ];
    for (const [text, x, z, h] of lines)
      labels.add(
        { text, fill: x === 0 ? 0xf2d790 : white, anchor: [0.5, 0.5] },
        wallSpec(point(x, side * 1.583, z), angle, side, h / 32),
      );
  }
  labels.mount();
}

export function createLocal(
  key: LocalKey,
  materials: MaterialPalette,
  angle = 0,
  flat = false,
  inside = false,
  number?: string,
) {
  const object = new Container({ label: 'local:' + key });
  mountLocal(
    object,
    placedLocal(key, angle, inside).filter(
      (p) => number === undefined || !p.id.startsWith('local:hook:'),
    ),
    coachPalette(materials),
    flat,
  );
  localLegends(object, key, angle, flat, number);
  if (inside)
    object.addChild(
      personnelDrawing(localPassengers(key, 9, key), angle, 'guests:' + key),
    );
  return object;
}
type Entry = { car: Container; pose: VehiclePose };
function animate(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
) {
  let changed = false;
  for (const [id, { car, pose }] of entries) {
    if (car.destroyed || !s.vehicles[id]) {
      entries.delete(id);
      continue;
    }
    changed =
      updateLocal(car, {
        ...coachPlatformDoors(s, pose),
        wheelAngle: wheels.phase(id),
      }) || changed;
  }
  return changed;
}
export function createWorldLocal(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const key = localKey(v.model)!;
      const angle = gpuActive() ? 0 : g10Direction(pose.angle);
      const marker = coachMarker(v.length);
      const car = pool.take(
        v.id,
        ['local', key, angle, v.number].join(':'),
        () => buildCar(v, materials, angle),
      );
      entries.set(v.id, { car, pose });
      car.position.set(pose.x, pose.y);
      if (gpuActive()) turnObject(car, pose.angle, marker);
      car.getChildByLabel(marker.label)!.visible = selected;
    },
    update: (s: GameState) => animate(entries, s, wheels),
  };
}

function buildCar(v: Vehicle, materials: MaterialPalette, angle: number) {
  const number = v.number.replace(v.model, '').trim();
  const object = createLocal(
    localKey(v.model)!,
    materials,
    angle,
    false,
    false,
    number,
  );
  object.addChild(coachMarker(v.length).draw(angle));
  return object;
}
