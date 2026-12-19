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
    parts: (v) => placedOt(v),
    pose: otTrackPose,
    bounds: otBounds,
    appearance: (v) =>
      [v.administration, v.cargo, v.load, v.capacity].join('/'),
    lettering: (object, v) =>
      wagonLegends(object, 0, false, otPlates(v)).mount(),
  });
}
