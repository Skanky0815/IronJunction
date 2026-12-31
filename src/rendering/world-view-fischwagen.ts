import { fishDoor, fischwagenHatch } from './fischwagen-body';
import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import { serviceLayers } from './wagon-service-layers';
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
    parts: (v) => placedFischwagen(0, 0, undefined, v.load > 0),
    movable: (id) => id.includes(':hatch:') || id.includes(':loading-door:'),
    doors: fishDoors,
    pose: fischwagenTrackPose,
    bounds: (_, angle) => fischwagenBounds(angle),
  });
}

const fishDoors = serviceLayers((parts, side, open) =>
  parts
    .filter(
      (p) =>
        p.id.endsWith(':hatch:0:' + side) ||
        p.id.endsWith(':loading-door:0:' + side),
    )
    .map((p) => ({
      ...p,
      ...(p.id.includes(':hatch:') ? fischwagenHatch : fishDoor)(
        G.hatchX[0],
        side,
        open,
      ),
    })),
);
