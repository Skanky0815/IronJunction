import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import {
  placedShort,
  shortTrackPose,
  shortBounds,
  shortPlates,
  shortFill,
} from './short-wagon';
import { gpuModelOf } from './gpu/gpu-routing';

import type { CargoDoors } from '../simulation/cargo-doors';
import type { Container } from './scene';
import type { PlacedPart } from './modular/assembly';
import { omkPalette } from './omk-paint';
import { shortHinge, lidTravel } from './short-wagon-body';
import { lidLayers, wagonDoorLayers } from './wagon-door-layers';
import { wagonLegends } from './goods-wagon-lettering';

import { rigidWagonScene } from './world-view-rigid-wagon';

export function createWorldShort(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  return rigidWagonScene(
    { ...omkPalette(materials), coachPaint: materials.iron },
    wheels,
    {
      kind: 'shortWagon',
      appearance: (v) =>
        [
          v.model,
          v.administration,
          v.number,
          v.cargo,
          v.brakeCab,
          shortFill(v),
        ].join('/'),
      parts: (v) => placedShort(v),
      movable: (id) => id.includes(':lid:'),
      doors: shortDoors,
      pose: shortTrackPose,
      bounds: shortBounds,
      lettering: (object, v) =>
        wagonLegends(object, 0, false, shortPlates(v)).mount(),
    },
  );
}

const turn = Math.PI / 2;

function shortDoors(
  root: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  const doors = wagonDoorLayers(shortHinge, root, parts, palette);
  const panels = lidLayers(root, parts, palette);
  if (!panels.length) return doors;
  let last = NaN;
  return (yaw: number, state?: CargoDoors) => {
    let changed = doors(yaw, state);
    const open = state?.doorSide === 0 ? state.door : 0;
    for (const { layer, pivot, side } of panels) {
      const gpu = gpuModelOf(layer);
      changed = gpu?.place(0, 0, yaw + turn) || changed;
      if (last !== open) gpu?.roll(side * open * lidTravel, pivot.x, pivot.z);
    }
    changed = changed || last !== open;
    last = open;
    return changed;
  };
}
