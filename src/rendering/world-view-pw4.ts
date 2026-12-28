import { bayBaggage } from '../shared/bay-baggage';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
import { Graphics } from './scene';
import { pw4WheelLayers, pw4IsAxle } from './pw4-wheels';
import { updatePw4Motion } from './pw4-motion';
import { coachPlatformDoors } from './compartment-coach-platform';
import type { WheelPhases } from './wheel-motion';
import { pw4GameGangways } from './pw4-game-gangways';
import { expressTrackGangways } from './express-coach-track';
import { pw4Pivot, pw4VehicleVariant } from './pw4-vehicle';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import { createPw4 } from './pw4-drawing';
import { placedPw4 } from './pw4-model';
import { PW4 } from './pw4-spec';
import type { Pw4Variant } from './pw4-spec';
import { bogieTrackPose } from './cc-track-pose';
import { coachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { coachVehicleBounds } from './compartment-coach-vehicle';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

type Entry = {
  cargoDoors?: CargoDoors;
  object: Container;
  bogies: ModelLayer[];
  gangways: ReturnType<typeof pw4GameGangways>;
  wheels: ((phase: number) => boolean)[];
  pose: ReturnType<typeof bogieTrackPose>;
};
export function createWorldPw4(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Entry>();
  return {
    place: (
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) => place(entries, materials, wheels, pool, v, selected, s),
    update: (
      s: GameState,
      _seconds: number,
      doors?: Map<string, CargoDoors>,
    ) => {
      let changed = false;
      for (const [id, e] of entries) {
        if (e.object.destroyed || !s.vehicles[id]) entries.delete(id);
        else {
          e.cargoDoors = doors?.get(id) ?? CLOSED_CARGO_DOORS;
          changed = animate(e, s.vehicles[id], s, wheels) || changed;
        }
      }
      return changed;
    },
  };
}
function build(
  v: Pw4Variant,
  materials: MaterialPalette,
  loaded: boolean,
  pose: ReturnType<typeof bogieTrackPose>,
  number: string,
): Entry {
  const object = createPw4(v, materials, 0, false, 0, loaded, true, number);
  const parts = placedPw4(v),
    palette = omkPalette(materials);
  const bogies = [-1, 1].map((e) =>
    coachLayer(
      parts.filter((p) => p.id.startsWith(`pw4:bogie:${e}`) && !pw4IsAxle(p)),
      palette,
      false,
    ),
  );
  const wheels = bogies.map((b, i) =>
    pw4WheelLayers(
      b,
      parts.filter((p) => p.id.startsWith(`pw4:bogie:${i ? 1 : -1}`)),
      palette,
    ),
  );
  const gangways = pw4GameGangways(v, materials);
  const length = v === 'bay06' ? bayBaggage.length : PW4.length;
  object.addChild(...bogies, gangways.layer, selection(0, length));
  return { object, bogies, gangways, wheels, pose };
}
function placeBogies(
  bogies: ModelLayer[],
  pose: ReturnType<typeof bogieTrackPose>,
  center: number,
) {
  for (const [i, p] of [pose.rear, pose.front].entries()) {
    const pivot = (i ? 1 : -1) * center;
    for (const layer of [bogies[i], ...bogies[i].children])
      if (layer instanceof ModelLayer) gpuModelOf(layer)?.place(0, 0, p.angle);
    bogies[i].position.set(
      p.x - pose.x - Math.cos(p.angle) * pivot,
      p.y - pose.y - Math.sin(p.angle) * pivot,
    );
  }
}
function selection(angle: number, length: number) {
  const b = coachVehicleBounds(angle, length, 4.2);
  return new Graphics({ label: 'pw4-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}

function animate(e: Entry, v: Vehicle, s: GameState, wheels: WheelPhases) {
  const motion =
    v.kind === 'wagon'
      ? (e.cargoDoors ?? CLOSED_CARGO_DOORS)
      : coachPlatformDoors(s, {
          ...e.pose,
          id: v.id,
          offstage: false,
        });
  const changed = updatePw4Motion(e.object, {
    door: motion.door,
    side: motion.doorSide,
    loaded: v.load > 0,
  });
  const rolled = e.wheels
    .map((update) => update(wheels.phase(v.id)))
    .some(Boolean);
  return changed || rolled;
}

function place(
  entries: Map<string, Entry>,
  materials: MaterialPalette,
  wheels: WheelPhases,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  s: GameState,
) {
  const variant = pw4VehicleVariant(v)!;
  const pose = bogieTrackPose(s, v, pw4Pivot(v));
  const car = pool.take(v.id, `pw4:${variant}:${v.number}`, () => {
    const entry = build(variant, materials, v.load > 0, pose, v.number);
    entries.set(v.id, entry);
    return entry.object;
  });
  car.position.set(pose.x, pose.y);
  turnObject(car, pose.angle, {
    label: 'pw4-selection',
    draw: (angle) => selection(angle, v.length),
  });
  const entry = entries.get(v.id)!;
  entry.pose = pose;
  placeBogies(entry.bogies, pose, pw4Pivot(v));
  animate(entry, v, s, wheels);
  entry.gangways.update(expressTrackGangways(s, v), pose.angle);
  car.getChildByLabel('pw4-selection')!.visible = selected;
}
