import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { fishLettering } from './fischwagen-lettering';
import { placedFischwagen } from './fischwagen-model';
import { fischwagenBounds, fischwagenTrackPose } from './fischwagen-vehicle';
import { omkPalette } from './omk-paint';
import { rigidWagonScene } from './world-view-rigid-wagon';

export function fischwagenPalette(materials: MaterialPalette) {
  return {
    ...omkPalette(materials),
    coachPaint: materials.timber ?? materials.sawmillBoard,
    coachRoof: materials.roofingFelt ?? materials.stone,
  };
}

export function createWorldFischwagen(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  return rigidWagonScene(fischwagenPalette(materials), wheels, {
    kind: 'fischwagen',
    lettering: (object) => fishLettering(object),
    parts: () => placedFischwagen(),
    pose: fischwagenTrackPose,
    bounds: (_, angle) => fischwagenBounds(angle),
  });
}
