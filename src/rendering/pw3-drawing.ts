import { createLegends, wallSpec } from './lettering/lettering';
import { pw3DoorLayers } from './pw3-moving-drawing';
import { registerPw3Motion, updatePw3Motion } from './pw3-animation';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { pw3SpokesPart } from './pw3-wheels';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import type { PlacedPart } from './modular/assembly';
import { placedPw3Parts } from './pw3-model';
import { omkPalette } from './omk-paint';
import { point } from './modular/assembly';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';

export function createPw3(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  schwerinNumber?: string,
) {
  const car = new Container(),
    palette = pw3Palette(materials);
  const parts = placedPw3Parts(angle, !!schwerinNumber),
    near = Math.cos(angle) >= 0 ? 1 : 0;
  const doors = pw3DoorLayers(parts, palette, side, angle, schwerinNumber);
  const { loaded, empty } = bodyLayers(parts, palette, side);
  const wheels = { graphics: new ModelLayer(), parts, palette, angle, side };
  car.addChild(wheels.graphics, doors[1 - near], empty, loaded, doors[near]);
  registerPw3Motion(car, {
    angle,
    doors: [doors[0], doors[1]],
    side: near ? 1 : -1,
    loaded,
    empty,
    wheels,
    wheelAngle: NaN,
  });
  updatePw3Motion(car, { door: 0, loaded: true, wheelAngle: 0 });
  if (!schwerinNumber) addLettering(car, angle, side);
  car.label = 'vehicle:pw3:lab-draft';
  return car;
}
function bodyLayers(
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
) {
  const fixed = parts.filter(
    (p) => !p.id.includes(':sliding-door:') && !pw3SpokesPart(p),
  );
  return {
    loaded: coachLayer(fixed, palette, side),
    empty: coachLayer(
      fixed.filter((p) => !p.id.startsWith('pw3:parcel:')),
      palette,
      side,
    ),
  };
}
const pw3Palette = (materials: MaterialPalette) => ({
  ...omkPalette(materials),
  coachPaint: materials.timber ?? materials.sawmillBoard,
  pw3Roof: materials.roofingFelt ?? materials.stone,
});
function addLettering(car: Container, angle: number, sideView: boolean) {
  const legends = createLegends(car, sideView, 0.12);
  for (const side of [-1, 1])
    legends.add(
      {
        text: 'Essen 3786\nPw3',
        fill: 0xe7dcb6,
        align: 'center',
        anchor: [0.5, 1],
      },
      wallSpec(
        point(2.12, wagonDepthY(side * 1.53, WAGON_ART_DEPTH), 2.45),
        angle,
        side,
        0.12 / 32,
      ),
    );
  legends.mount();
}
