import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { coachLayer } from './compartment-coach-paint';

export function pw3DoorLayers(
  parts: PlacedPart[],
  materials: MaterialPalette,
  sideView: boolean,
) {
  return [-1, 1].map((side) => {
    const door = new Container();
    door.addChild(
      coachLayer(
        parts.filter((p) => p.id === `pw3:sliding-door:${side}`),
        materials,
        sideView,
      ),
    );
    return door;
  });
}
