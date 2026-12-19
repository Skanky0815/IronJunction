import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import {
  placedShort,
  shortTrackPose,
  shortBounds,
  shortPlates,
  shortFill,
} from './short-wagon';
import { shortHinge } from './short-wagon-body';
import { wagonDoorLayers } from './wagon-door-layers';
import { wagonLegends } from './goods-wagon-lettering';
import { omkPalette } from './omk-paint';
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
      doors: (...args) => wagonDoorLayers(shortHinge, ...args),
      pose: shortTrackPose,
      bounds: shortBounds,
      lettering: (object, v) =>
        wagonLegends(object, 0, false, shortPlates(v)).mount(),
    },
  );
}
