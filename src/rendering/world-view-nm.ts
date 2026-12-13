import type { Container } from 'pixi.js';
import { CLOSED_CARGO_DOORS } from '../simulation/cargo-doors';
import { point, transform, type PlacedPart } from './modular/assembly';
import { nmHinge } from './nm-body';
import { gpuModelOf } from './gpu/gpu-routing';
import { omkLayer, omkPalette } from './omk-paint';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { placedNm } from './nm-model';
import { nmBounds, nmPlates, nmTrackPose } from './nm-vehicle';
import { wagonLegends } from './goods-wagon-lettering';
import { rigidWagonScene } from './world-view-rigid-wagon';

export function createWorldNm(materials: MaterialPalette, wheels: WheelPhases) {
  return rigidWagonScene(omkPalette(materials), wheels, {
    kind: 'nm',
    parts: (v) => placedNm(0, false, v.load > 0),
    doors: nmDoors,
    pose: nmTrackPose,
    bounds: nmBounds,
    lettering: (object, v) =>
      wagonLegends(object, 0, false, nmPlates(v.number)).mount(),
  });
}

function nmDoors(
  root: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  const leaves = parts
    .filter((p) => p.id.startsWith('nm:door:'))
    .map((p) => {
      const [, , side, d] = p.id.split(':').map(Number);
      const local = { ...p, position: point(0, 0, p.position.z) };
      const layer = root.addChild(omkLayer([local], palette, false));
      return { layer, side, d };
    });
  return (yaw: number, doors = CLOSED_CARGO_DOORS) => {
    let changed = false;
    for (const { layer, side, d } of leaves) {
      const open = side === doors.doorSide ? doors.door : 0;
      const hinge = nmHinge(side, d, open);
      const at = transform(hinge.origin, point(), yaw);
      layer.position.set(at.x, at.y);
      changed = gpuModelOf(layer)?.place(0, 0, yaw + hinge.yaw) || changed;
    }
    return changed;
  };
}
