import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { a8Bounds, a8Plates, a8TrackPose, placedA8 } from './a8-model';
import { wagonLegends } from './goods-wagon-lettering';
import { omkPalette } from './omk-paint';
import { rigidWagonScene } from './world-view-rigid-wagon';

export function createWorldA8(materials: MaterialPalette, wheels: WheelPhases) {
  return rigidWagonScene(omkPalette(materials), wheels, {
    kind: 'v',
    parts: (v) => placedA8(v.brakeCab),
    pose: a8TrackPose,
    bounds: a8Bounds,
    appearance: (v) => [v.administration, v.number, v.brakeCab].join('/'),
    lettering: (object, v) =>
      wagonLegends(object, 0, false, a8Plates(v)).mount(),
  });
}
