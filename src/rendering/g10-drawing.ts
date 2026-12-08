import { createLegends, wallSpec } from './lettering/lettering';
import { cacheFlat } from './gpu/gpu-routing';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { g10DoorLayers } from './g10-moving-drawing';
import {
  g10MovingPart,
  registerG10Motion,
  updateG10Motion,
} from './g10-animation';
import { wagonFrameCenter } from './goods-wagon-frame';
import { Container, Graphics } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { paintG10Side } from './g10-side-view';
import type { PlacedPart } from './modular/assembly';
import { placedG10Parts, g10IsChassis, g10HasCab } from './g10-model';
import type { G10Variant } from './g10-model';
import { paintAssemblyParts } from './modular/drawing';
import { point } from './modular/assembly';

export function createG10(
  variant: G10Variant,
  materials: MaterialPalette,
  angle = 0,
  sideView = false,
  depth = WAGON_ART_DEPTH,
) {
  const object = new Container(),
    parts = placedG10Parts(variant, angle, depth);
  const palette = g10Palette(materials),
    cab = g10HasCab(variant);
  const context = {
    object,
    parts,
    palette,
    sideView,
    angle,
    cab,
    variant,
    depth,
  };
  const { doors, spokes, near } = movingLayers(context);
  object.addChild(spokes);
  if (doors.length) object.addChild(doors[1 - near]);
  paintG10Body(context);
  if (doors.length) object.addChild(doors[near]);
  paintRoofs(object, parts, palette, sideView);
  return finishG10(object, { spokes, doors, angle, sideView, cab }, variant);
}
const isRoof = (p: PlacedPart) =>
  ['g10:roof', 'g10:roof-joints', 'g10:gutters', 'g10:brake-cab-roof'].includes(
    p.id,
  );
function paintLayer(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  sideView: boolean,
) {
  if (!parts.length) return;
  const g = new Graphics();
  if (sideView) paintG10Side(g, parts, materials);
  else paintAssemblyParts(g, parts, true, materials, true, false);
  cacheFlat(g);
  object.addChild(g);
}

const G10_LETTERING = [
  ['Gm 41 204', 2.16, 0.15],
  ['15 000 kg', 1.84, 0.1],
] as const;
function addLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  offset: number,
  depth: number,
) {
  const legends = createLegends(object, sideView, 0.25);
  for (const side of [-1, 1])
    for (const [text, z, size] of G10_LETTERING) {
      const local = point(
        side * -2.96 + offset,
        wagonDepthY(side * 1.47, depth),
        z,
      );
      legends.add(
        { text, fill: 0xd7cba8 },
        wallSpec(local, angle, side, size / 32),
      );
    }
  legends.mount();
}

function g10Palette(materials: MaterialPalette): MaterialPalette {
  return {
    ...materials,
    wagonWood: materials.timber ?? materials.sawmillBoard,
    wagonCabWood: materials.timber ?? materials.sawmillBoard,
    wagonRoof: materials.roofingFelt ?? materials.stone,
  };
}

function paintRoofs(
  object: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
  sideView: boolean,
) {
  paintLayer(
    object,
    parts.filter((p) => isRoof(p) && p.id !== 'g10:brake-cab-roof'),
    palette,
    sideView,
  );
  paintLayer(
    object,
    parts.filter((p) => p.id === 'g10:brake-cab-roof'),
    palette,
    sideView,
  );
}

function restMotion(variant: G10Variant) {
  return {
    door: variant === 'open' || variant === 'plainOpen' ? 1 : 0,
    wheelAngle: 0,
  };
}

type G10Context = {
  object: Container;
  parts: PlacedPart[];
  palette: MaterialPalette;
  angle: number;
  sideView: boolean;
  cab: boolean;
  variant: G10Variant;
  depth: number;
};
function movingLayers({
  variant,
  parts,
  palette: materials,
  angle,
  sideView,
}: G10Context) {
  return {
    doors: g10IsChassis(variant)
      ? []
      : g10DoorLayers(parts, materials, angle, sideView, g10HasCab(variant)),
    spokes: new Graphics(),
    near: Math.cos(angle) >= 0 ? 1 : 0,
  };
}

function paintG10Body({
  object,
  parts,
  palette: materials,
  sideView,
  angle,
  cab,
  variant,
  depth,
}: G10Context) {
  paintLayer(
    object,
    parts.filter((p) => !isRoof(p) && !g10MovingPart(p)),
    materials,
    sideView,
  );
  if (!g10IsChassis(variant))
    addLettering(object, angle, sideView, -wagonFrameCenter(cab), depth);
}

function finishG10(
  object: Container,
  motion: Parameters<typeof registerG10Motion>[1],
  variant: G10Variant,
) {
  registerG10Motion(object, motion);
  updateG10Motion(object, restMotion(variant));
  object.label = `vehicle:g10-model:${variant}${motion.sideView ? ':side' : ''}`;
  return object;
}
