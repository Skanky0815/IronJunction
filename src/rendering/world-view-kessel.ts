import { topfSpec } from '../shared/topf';
import { placedTopf, topfPlates } from './topf-model';
import { topfTrackPose } from './topf-vehicle';
import { tankService } from './wagon-service-layers';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { placedKessel, kesselTrackPose } from './kessel-model';
import { kesselPlates } from './kessel-plate';
import { wagonLegends } from './goods-wagon-lettering';
import { kesselBounds } from './kessel-layout';
import { omkPalette } from './omk-paint';
import { rigidWagonScene } from './world-view-rigid-wagon';

export function createWorldKessel(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  return rigidWagonScene(omkPalette(materials), wheels, {
    kind: 'kessel',
    appearance: (v) => v.model,
    doors: (root, parts, palette) => tankService(parts, root, palette),
    parts: (v) => placedKessel(v.brakeCab, 0, v.number, v.model),
    pose: kesselTrackPose,
    bounds: kesselBounds,
    lettering: (object, v) =>
      wagonLegends(
        object,
        0,
        false,
        kesselPlates(v.brakeCab, v.number, v.model),
      ).mount(),
  });
}

export function createWorldTopf(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  return rigidWagonScene(omkPalette(materials), wheels, {
    kind: 'topf',
    appearance: (v) => v.model,
    parts: (v) => placedTopf(topfSpec(v.model)!),
    pose: topfTrackPose,
    bounds: kesselBounds,
    lettering: (object, v) =>
      wagonLegends(object, 0, false, topfPlates(topfSpec(v.model)!)).mount(),
  });
}
