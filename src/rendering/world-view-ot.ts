import { lidLayers } from './wagon-door-layers';
import { gpuModelOf } from './gpu/gpu-routing';
import type { CargoDoors } from '../simulation/cargo-doors';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { otBounds, otPlates, otTrackPose, placedOt } from './ot-model';
import { wagonLegends } from './goods-wagon-lettering';
import { omkPalette } from './omk-paint';
import { rigidWagonScene } from './world-view-rigid-wagon';

export const otPalette = (m: MaterialPalette) => ({
  ...omkPalette(m),
  coachPaint: m.iron,
});

export function createWorldOt(materials: MaterialPalette, wheels: WheelPhases) {
  return rigidWagonScene(otPalette(materials), wheels, {
    kind: 'ot',
    movable: (id) => id.includes(':lid:'),
    doors: talbotMotion,
    parts: (v) => placedOt(v),
    pose: otTrackPose,
    bounds: otBounds,
    appearance: (v) =>
      [v.model, v.number, v.administration, v.cargo, v.load, v.capacity].join(
        '/',
      ),
    lettering: (object, v) =>
      wagonLegends(object, 0, false, otPlates(v)).mount(),
  });
}

function talbotMotion(...args: Parameters<typeof lidLayers>) {
  const panels = lidLayers(...args);
  let previous = NaN;
  return (yaw: number, state?: CargoDoors) => {
    const amount = (state?.doorSide ?? 0) * (state?.door ?? 0);
    const moved = amount !== previous;
    previous = amount;
    let changed = moved && panels.length > 0;
    for (const { layer, pivot, side } of panels) {
      const gpu = gpuModelOf(layer);
      const open = state?.doorSide === side ? state.door : 0;
      changed = gpu?.place(0, 0, yaw + Math.PI / 2) || changed;
      if (moved) gpu?.roll(side * open * 1.1, pivot.x, pivot.z);
    }
    return changed;
  };
}
