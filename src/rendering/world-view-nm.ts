import { baySlide } from './bay-covered';
import { barrelCount } from './beer-barrel';
import { isEsslingen } from '../shared/esslingen';
import { esslingenPlates } from './esslingen';
import { wagonDoorLayers } from './wagon-door-layers';
import { nmHinge } from './nm-body';
import { omkPalette } from './omk-paint';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { nmVehicleParts, milkFill } from './nm-model';
import { nmBounds, nmPlates, nmTrackPose } from './nm-vehicle';
import { wagonLegends } from './goods-wagon-lettering';
import { rigidWagonScene } from './world-view-rigid-wagon';

export function createWorldNm(materials: MaterialPalette, wheels: WheelPhases) {
  return rigidWagonScene(omkPalette(materials), wheels, {
    kind: 'nm',
    appearance: (v) =>
      [v.model, v.number, v.cargo, milkFill(v), barrelCount(v)].join(':'),
    parts: nmVehicleParts,
    doors: (...args) =>
      wagonDoorLayers(
        args[1].some((p) => p.id === 'nm:bay-frame') ? baySlide : nmHinge,
        ...args,
      ),
    pose: nmTrackPose,
    bounds: nmBounds,
    lettering: (object, v) =>
      wagonLegends(
        object,
        0,
        false,
        isEsslingen(v)
          ? esslingenPlates(v.number)
          : nmPlates(v.number, v.model),
      ).mount(),
  });
}
