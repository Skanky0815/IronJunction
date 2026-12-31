import type { Railway } from '../shared/railways';
import { WAGON_ART_DEPTH } from './wagon-depth-layout';
import { addOmkLettering } from './omk-lettering';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { placedOmkParts } from './omk-model';
import { omkIsFrame, omkDoorOpen } from './omk-geometry';
import type { OmkVariant } from './omk-geometry';
import { registerOmkMotion, updateOmkMotion } from './omk-motion';
import { omkLayer, omkPalette } from './omk-paint';

export function createOmk(
  variant: OmkVariant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  fill = 1,
  depth = WAGON_ART_DEPTH,
  mark?: Railway,
  number?: string,
) {
  const door = Number(omkDoorOpen(variant));
  const object = new Container(),
    parts = placedOmkParts(variant, angle, door, fill, depth),
    palette = omkPalette(materials);
  const motion = {
    ...motionLayers(variant, palette, angle, side),
    depth,
  };
  object.addChild(
    motion.spokes,
    motion.far,
    staticLayers(parts, palette, angle, side),
    motion.near,
  );
  if (!omkIsFrame(variant))
    addOmkLettering(object, angle, side, depth, mark, number);
  addRoof(object, parts, palette, side);
  return finishOmk(object, motion, variant, side);
}
function staticLayers(
  parts: PlacedPart[],
  palette: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const layer = new Container();
  const nearSide = Math.cos(angle) >= 0 ? 1 : -1;
  const nearEnd = Math.sin(angle) >= 0 ? 1 : -1;
  const walls = parts.filter(
    (p) =>
      p.id === `omk:side:${nearSide}` || p.id === `omk:end-wall:${nearEnd}`,
  );
  layer.addChild(
    omkLayer(parts.filter(staticPart), palette, side),
    omkLayer(
      parts.filter((p) => p.id.startsWith('omk:cargo:')),
      palette,
      side,
    ),
    omkLayer(walls, palette, side),
  );
  return layer;
}
const staticPart = (p: PlacedPart) =>
  !p.id.startsWith('omk:cargo:') &&
  !p.id.includes(':wheel-spokes:') &&
  !p.id.startsWith('omk:door:') &&
  !['omk:brake-cab', 'omk:hand-brake-cover', 'omk:brake-cab-roof'].includes(
    p.id,
  );

function motionLayers(
  variant: OmkVariant,
  palette: MaterialPalette,
  angle: number,
  side: boolean,
) {
  return {
    spokes: new ModelLayer(),
    far: new ModelLayer(),
    near: new ModelLayer(),
    variant,
    palette,
    angle,
    side,
  };
}
function addRoof(
  object: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
) {
  object.addChild(
    omkLayer(
      parts.filter((p) =>
        ['omk:brake-cab', 'omk:hand-brake-cover'].includes(p.id),
      ),
      palette,
      side,
    ),
    omkLayer(
      parts.filter((p) => p.id === 'omk:brake-cab-roof'),
      palette,
      side,
    ),
  );
}

function finishOmk(
  object: Container,
  motion: Parameters<typeof registerOmkMotion>[1],
  variant: OmkVariant,
  side: boolean,
) {
  object.label = `vehicle:omk-model:${variant}${side ? ':side' : ''}`;
  registerOmkMotion(object, motion);
  updateOmkMotion(object, {
    door: Number(omkDoorOpen(variant)),
    wheelAngle: 0,
  });
  return object;
}
