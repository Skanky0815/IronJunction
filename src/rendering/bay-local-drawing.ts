import { baggageLegends } from './swabian-baggage';
import { createGwl } from './bay-gwl';

import {
  gwl,
  bayPost,
  localKey,
  swabian,
  swabianModels,
} from '../shared/bay-local-spec';
import { createPost, updatePost } from './bay-post-drawing';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
import { white } from './bay-express-lining';
import { point } from './modular/assembly';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import { localCars, type LocalKey, placedLocal } from './bay-local';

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

const bayPlate = {
  mark: 'bayern' as const,
  x: 0,
  y: 1.58,
  z: 2.77,
  height: 0.39,
};
const wuePlate = {
  mark: 'wuerttemberg' as const,
  x: 0,
  y: 1.571,
  z: 1.76,
  height: 0.43,
};
export function localLegends(
  car: Container,
  v: LocalKey,
  angle: number,
  flat: boolean,
  number = localCars[v].number,
) {
  if (v === 'wueGep') return baggageLegends(car, angle, flat, number);
  if (swabian(v)) {
    const serial = number.replace(/^(BC|C4)\s+/, '');
    return swabianSigns(car, v, angle, flat, serial);
  }
  const { half } = localCars[v];
  const plate = bayPlate;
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
    placedLocal(key, angle, inside, 0, key === 'wueGep').filter(
      (p) => number === undefined || !p.id.startsWith('local:hook:'),
    ),
    coachPalette(materials),
    flat,
  );
  localLegends(object, key, angle, flat, number);
  if (inside && key !== 'wueGep')
    object.addChild(
      personnelDrawing(localPassengers(key, 9, key), angle, 'guests:' + key),
    );
  return object;
}
function vanLoaded(s: GameState, v: Vehicle, working: boolean) {
  if (!working) return v.load > 0;
  const order = s.orders.find(
    (o) => o.vehicleId === v.id && o.phase === 'working',
  );
  if (!order || order.remaining > order.duration / 2) return v.load > 0;
  return order.operation === 'load' || v.load > order.amount;
}
type Entry = { car: Container; pose: VehiclePose };
function animate(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
  doors: Map<string, CargoDoors>,
) {
  let changed = false;
  for (const [id, { car, pose }] of entries) {
    if (car.destroyed || !s.vehicles[id]) {
      entries.delete(id);
      continue;
    }
    const v = s.vehicles[id];
    const motion = {
      ...coachPlatformDoors(s, pose),
      wheelAngle: wheels.phase(id),
    };
    const cargo = doors.get(id) ?? CLOSED_CARGO_DOORS;
    const loaded = vanLoaded(s, v, doors.has(id));
    const updated =
      v.model === gwl.name || v.model === swabianModels.wueGep.name
        ? updateLocal(car, { ...motion, loaded, cargo })
        : v.model === bayPost.name
          ? updatePost(car, motion, loaded, cargo)
          : updateLocal(car, motion);
    changed = updated || changed;
  }
  return changed;
}
export function createWorldLocal(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Entry>();
  const empty = new Map<string, CargoDoors>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const angle = gpuActive() ? 0 : g10Direction(pose.angle);
      const marker = coachMarker(v.length);
      const car = pool.take(
        v.id,
        ['local', v.model, angle, v.number].join(':'),
        () => buildCar(v, materials, angle),
      );
      entries.set(v.id, { car, pose });
      car.position.set(pose.x, pose.y);
      if (gpuActive()) turnObject(car, pose.angle, marker);
      car.getChildByLabel(marker.label)!.visible = selected;
    },
    update: (s: GameState, _seconds: number, doors = empty) =>
      animate(entries, s, wheels, doors),
  };
}

function buildCar(v: Vehicle, materials: MaterialPalette, angle: number) {
  const number = v.number.replace(v.model, '').trim();
  const object =
    v.model === gwl.name
      ? createGwl(materials, angle, false, false, number)
      : v.model === bayPost.name
        ? createPost(materials, angle, false, false, number)
        : createLocal(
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

function classLabel(v: keyof typeof swabianModels, x: number) {
  if (v === 'wueBC39') return x > 0 ? '2' : '3';
  return v === 'ci05' || v === 'wueE' ? '3' : '4';
}
function swabianSigns(
  car: Container,
  v: keyof typeof swabianModels,
  angle: number,
  flat: boolean,
  number: string,
) {
  const labels = wagonLegends(car, angle, flat, wuePlate);
  for (const side of [-1, 1]) {
    const outer = swabianModels[v].centers[0];
    for (const x of [outer, 0, -outer]) {
      const text = x === 0 ? number : classLabel(v, x);
      labels.add(
        {
          text,
          fill: v === 'di08' || v === 'wueC72' ? 0x171816 : 0xf1d28d,
          anchor: [0.5, 0.5],
        },
        wallSpec(
          point(x, side * 1.578, x === 0 ? 1.43 : 1.65),
          angle,
          side,
          (x === 0 ? 0.12 : 0.23) / 32,
        ),
      );
    }
  }
  labels.mount();
}
