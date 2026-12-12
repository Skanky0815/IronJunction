import { coachPlates } from './coach-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { pwFixedLayer } from './pw-fixed-layer';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { coachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { placedPwParts } from './pw-model';
import { registerPwMotion, updatePwMotion } from './pw-motion';
import { addPwLettering } from './pw-lettering';
import { gpuActive } from './gpu/gpu-routing';

export function createPw(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  door = 0,
  loaded = false,
  mark = 'Pw',
) {
  const object = new Container({ label: 'vehicle:pw:model' });
  const palette = {
    ...omkPalette(materials),
    coachPaint: materials.timber ?? materials.sawmillBoard,
    pw3Roof: materials.roofingFelt ?? materials.stone,
  };
  const layers = pwLayers(placedPwParts(angle), palette, angle, side, mark);
  const { empty, cargo, body, doors } = layers,
    gpu = gpuActive() && !side;
  if (gpu) object.addChild(empty, cargo, ...doors);
  else {
    const near = Math.cos(angle) >= 0 ? 1 : 0;
    object.addChild(doors[1 - near], empty, body, doors[near]);
  }
  if (mark !== 'Pwg')
    wagonLegends(object, angle, side, coachPlates.pw(mark)).mount();
  registerPwMotion(object, { angle, doors, cargo, empty, loaded: body, gpu });
  updatePwMotion(object, { door, loaded });
  return object;
}
function pwLayers(
  parts: PlacedPart[],
  palette: MaterialPalette,
  angle: number,
  side: boolean,
  mark: string,
) {
  const fixed = parts.filter((p) => !p.id.includes('sliding-door:'));
  const gpu = gpuActive() && !side;
  return {
    cargo: gpu
      ? pwFixedLayer(
          fixed.filter((p) => p.id.includes('luggage:')),
          palette,
          side,
          'cargo',
        )
      : new Container(),
    empty: pwFixedLayer(
      fixed.filter((p) => !p.id.includes('luggage:')),
      palette,
      side,
      'empty',
    ),
    body: gpu ? new Container() : coachLayer(fixed, palette, side),
    doors: [-1, 1].map((s) =>
      pwDoorLayer(parts, palette, angle, side, s, mark),
    ),
  };
}
function pwDoorLayer(
  parts: PlacedPart[],
  palette: MaterialPalette,
  angle: number,
  sideView: boolean,
  side: number,
  mark: string,
) {
  const door = new Container();
  door.addChild(
    coachLayer(
      parts.filter((p) => p.id === 'pw:sliding-door:' + side),
      palette,
      sideView,
    ),
  );
  if (mark === 'Pwg')
    wagonLegends(door, angle, sideView, coachPlates.pw(mark), 1, 0, [
      side,
    ]).mount();
  else addPwLettering(door, angle, sideView, side, mark);
  return door;
}
