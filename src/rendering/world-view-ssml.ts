import { saxSsmlStyle } from '../shared/ssml-geometry';
import { Graphics, type Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { createSsml } from './ssml-drawing';
import { placedSsml } from './ssml-model';
import { ssmlLoad, ssmlTrackPose, ssmlBounds } from './ssml-vehicle';
import {
  ssmlGameBogies,
  placeSsmlBogies,
  rollSsmlBogies,
} from './ssml-game-bogies';
import { omkPalette } from './omk-paint';
import { stillSsml } from './ssml-spec';
import { releaseHrmzResources } from './hrmz-resources';
import { turnObject } from './gpu/gpu-turn';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
type Entry = { object: Container; bogies: ReturnType<typeof ssmlGameBogies> };
export function createWorldSsml(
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
    update(s: GameState) {
      let changed = false;
      for (const [id, e] of entries)
        if (e.object.destroyed || !s.vehicles[id]) entries.delete(id);
        else if (wheels.moved(id))
          changed = rollSsmlBogies(e.bogies, wheels.phase(id)) || changed;
      return changed;
    },
  };
}
function build(v: Vehicle, materials: MaterialPalette) {
  const load = ssmlLoad(v),
    object = createSsml(
      load,
      materials,
      0,
      false,
      stillSsml(),
      false,
      true,
      v.administration,
      saxSsmlStyle(v.model),
      v.number,
    );
  const bogies = ssmlGameBogies(
    object,
    placedSsml(load),
    omkPalette(materials),
  );
  object.addChild(selection(0));
  return { object: releaseHrmzResources(object), bogies };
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
  const object = pool.take(
    v.id,
    v.model + ':' + v.administration + ':' + v.number + ':' + ssmlLoad(v),
    () => {
      const entry = build(v, materials);
      entries.set(v.id, entry);
      return entry.object;
    },
  );
  const pose = ssmlTrackPose(s, v),
    entry = entries.get(v.id)!;
  object.position.set(pose.x, pose.y);
  turnObject(object, pose.angle, { label: 'ssml-selection', draw: selection });
  placeSsmlBogies(entry.bogies, pose);
  rollSsmlBogies(entry.bogies, wheels.phase(v.id));
  object.getChildByLabel('ssml-selection')!.visible = selected;
}
function selection(angle: number) {
  const b = ssmlBounds(angle);
  return new Graphics({ label: 'ssml-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.2 });
}
