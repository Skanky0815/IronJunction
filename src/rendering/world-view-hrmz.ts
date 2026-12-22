import { isBay339 } from '../shared/bay339';
import { selectHrmz } from './hrmz-world-selection';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { createHrmz } from './hrmz-drawing';
import { updateHrmzTrackPair } from './hrmz-motion';
import { hrmzTrackPair } from './hrmz-track-pair';
import { turnObject } from './gpu/gpu-turn';
export function createWorldHrmz(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Container>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) {
      placeVehicle(entries, materials, wheels, pool, v, selected, s);
    },
    update(s: GameState) {
      let changed = false;
      for (const [id, object] of entries)
        if (object.destroyed || !s.vehicles[id]) entries.delete(id);
        else changed = placeEntry(object, s.vehicles[id], s, wheels) || changed;
      return changed;
    },
  };
}
function placeVehicle(
  entries: Map<string, Container>,
  materials: MaterialPalette,
  wheels: WheelPhases,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  s: GameState,
) {
  const mode = `pair-${v.load > 0 ? 'straight' : 'empty'}${isBay339(v.model) ? ':bay339' : ''}${v.brakeCab ? ':cab' : ''}`;
  const object = pool.take(
    v.id,
    `hrmz:${v.administration}:${v.number}:${mode}:${Math.ceil((v.load / v.capacity) * 12)}`,
    () => {
      const object = createHrmz(
        materials,
        0,
        false,
        mode,
        v.load / v.capacity,
        v.administration,
        v.number,
      );
      entries.set(v.id, object);
      return object;
    },
  );
  placeEntry(object, v, s, wheels);
  selectHrmz(object, v, s, selected);
}
function placeEntry(
  object: Container,
  v: Vehicle,
  s: GameState,
  wheels: WheelPhases,
) {
  const pair = hrmzTrackPair(s, v);
  object.position.set(pair.x, pair.y);
  const poses = [pair.rear, pair.front].map((p) => ({
    x: p.x - pair.x,
    y: p.y - pair.y,
    angle: p.angle,
  }));
  const phase = wheels.phase(v.id);
  const changed = updateHrmzTrackPair(
    object,
    poses,
    v.load > 0 ? pair.angle : undefined,
    [v.brakeCab ? -phase : phase, phase],
  );
  if (v.load > 0) turnObject(object.children[2], pair.angle);
  return changed;
}
