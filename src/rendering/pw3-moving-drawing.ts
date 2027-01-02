import { schwerinLettering } from './schwerin-lettering';
import { coachPlates } from './coach-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { coachLayer } from './compartment-coach-paint';

export function pw3DoorLayers(
  parts: PlacedPart[],
  materials: MaterialPalette,
  sideView: boolean,
  angle = 0,
  number?: string,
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
    if (number)
      schwerinLettering(door, 'mffepw3', angle, sideView, number, true, [side]);
    else
      wagonLegends(door, angle, sideView, coachPlates.pw3, 1, 0.12, [
        side,
      ]).mount();
    return door;
  });
}
