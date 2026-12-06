import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { pw3DoorLayers } from './pw3-moving-drawing';
import { registerPw3Motion, updatePw3Motion } from './pw3-animation';
import { Container, Graphics, Text, Matrix } from 'pixi.js';
import { pw3SpokesPart } from './pw3-wheels';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import type { PlacedPart } from './modular/assembly';
import { placedPw3Parts } from './pw3-model';
import { omkPalette } from './omk-paint';
import { point, transform, project } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';

export function createPw3(materials: MaterialPalette, angle = 0, side = false) {
  const car = new Container(),
    palette = pw3Palette(materials);
  const parts = placedPw3Parts(angle),
    near = Math.cos(angle) >= 0 ? 1 : 0;
  const doors = pw3DoorLayers(parts, palette, side);
  const { loaded, empty } = bodyLayers(parts, palette, side);
  const wheels = { graphics: new Graphics(), parts, palette, angle, side };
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
  if (gpuActive() && !side) addLiveLettering(car, angle);
  else if (Math.abs(Math.cos(angle)) > 0.12)
    car.addChild(lettering(angle, side));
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
function lettering(angle: number, side: boolean) {
  const face = Math.cos(angle) >= 0 ? 1 : -1;
  const p = transform(
    point(2.12, wagonDepthY(face * 1.53, WAGON_ART_DEPTH), 2.45),
    point(),
    angle,
  );
  const q = (side ? g10SideProject : project)(p),
    k = 0.12 / 32;
  const text = pw3Text();
  text.anchor.set(0.5, 1);
  text.setFromMatrix(
    new Matrix(
      face * Math.cos(angle) * k,
      face * Math.sin(angle) * k,
      0,
      k * (side ? 1 : 0.55),
      q.x,
      q.y,
    ),
  );
  return text;
}

function pw3Text() {
  return new Text({
    text: 'K.P.E.V.\nEssen 3786\nPw3',
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xe7dcb6,
      align: 'center',
      fontWeight: 'bold',
    },
  });
}

function addLiveLettering(car: Container, angle: number) {
  for (const side of [-1, 1]) {
    const text = pw3Text();
    text.anchor.set(0.5, 1);
    car.addChild(text);
    const local = point(2.12, wagonDepthY(side * 1.53, WAGON_ART_DEPTH), 2.45);
    liveDecal(text, wallSpec(local, angle, side, 0.12 / 32));
  }
}
