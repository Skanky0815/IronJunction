import { wagonCover } from './bay309-cover';
import { cargoDoorStates, CLOSED_CARGO_DOORS } from '../simulation/cargo-doors';
import { Container, Graphics } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { createFlatWagon } from './flat-wagon-drawing';
import { updateFlatWagonMotion } from './flat-wagon-motion';
import {
  flatWagonVariant,
  flatWagonLoad,
  flatWagonBounds,
} from './flat-wagon-vehicle';
import { flatWagonTrackPose } from './flat-wagon-track-pose';
import { turnObject } from './gpu/gpu-turn';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
export function createWorldFlatWagon(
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
      placeWagon(entries, materials, wheels, pool, v, selected, s);
    },
    update(s: GameState, _seconds: number, doors = cargoDoorStates(s)) {
      let changed = false;
      for (const [id, root] of entries)
        if (root.destroyed || !s.vehicles[id]) entries.delete(id);
        else
          changed =
            updateFlatWagonMotion(root, {
              wheel: wheels.phase(id),
              cover: wagonCover(s.vehicles[id], s.orders),
              ...(doors.get(id) ?? CLOSED_CARGO_DOORS),
            }) || changed;
      return changed;
    },
  };
}
function selection(v: Vehicle, angle: number) {
  const b = flatWagonBounds(v, angle);
  return new Graphics({ label: 'flat-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.2 });
}

function buildFlat(v: Vehicle, materials: MaterialPalette) {
  return createFlatWagon(
    flatWagonVariant(v)!,
    flatWagonLoad(v),
    materials,
    0,
    false,
    v.administration,
    v.number,
  );
}
function placeWagon(
  entries: Map<string, Container>,
  materials: MaterialPalette,
  wheels: WheelPhases,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  s: GameState,
) {
  const variant = flatWagonVariant(v)!,
    load = flatWagonLoad(v);
  const object = pool.take(
    v.id,
    `flat:${v.administration}:${variant}:${v.number}:${typeof load === 'string' ? load : (load.bulk === 'covered' ? load.goods : load.bulk) + load.fill}`,
    () => {
      const root = buildFlat(v, materials);
      root.addChild(selection(v, 0));
      updateFlatWagonMotion(root, initialMotion(v, s, wheels));
      entries.set(v.id, root);
      return root;
    },
  );
  const pose = flatWagonTrackPose(s, v);
  object.position.set(pose.x, pose.y);
  turnObject(object, pose.angle, {
    label: 'flat-selection',
    draw: (angle) => selection(v, angle),
  });
  object.getChildByLabel('flat-selection')!.visible = selected;
}

function initialMotion(v: Vehicle, s: GameState, wheels: WheelPhases) {
  return { wheel: wheels.phase(v.id), door: 0, cover: wagonCover(v, s.orders) };
}
