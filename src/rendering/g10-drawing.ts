import { g10Plate } from './g10-plate';
import { type Railway } from '../shared/railways';
import { wagonLegends } from './goods-wagon-lettering';
import { cacheFlat } from './gpu/gpu-routing';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { wagonFrameCenter } from './goods-wagon-frame';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { g10DoorLayers } from './g10-moving-drawing';
import {
  g10MovingPart,
  registerG10Motion,
  updateG10Motion,
} from './g10-animation';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { paintG10Side } from './g10-side-view';
import type { PlacedPart } from './modular/assembly';
import {
  placedG10Parts,
  g10IsOpen,
  g10IsChassis,
  g10HasCab,
} from './g10-model';
import type { G10Variant, G10Load } from './g10-model';
import { paintAssemblyParts } from './modular/drawing';

export function createG10(
  variant: G10Variant,
  materials: MaterialPalette,
  angle = 0,
  sideView = false,
  depth = WAGON_ART_DEPTH,
  mark: Railway = 'preussen',
  load?: G10Load,
  number?: string,
) {
  const object = new Container(),
    parts = placedG10Parts(variant, angle, depth, load);
  const palette = g10Palette(materials),
    cab = g10HasCab(variant);
  const view = { angle, sideView, depth, mark, number };
  const context = { object, parts, palette, cab, variant, ...view };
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
  const g = new ModelLayer();
  if (sideView) paintG10Side(g, parts, materials);
  else paintAssemblyParts(g, parts, true, materials, true, false);
  cacheFlat(g);
  object.addChild(g);
}

function addLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  cab: boolean,
  depth: number,
  mark: Railway,
  number?: string,
) {
  const legends = wagonLegends(
    object,
    angle,
    sideView,
    g10Plate(cab, mark, number),
    depth,
    0.25,
  );
  for (const side of [-1, 1]) {
    const anchor = point(
      -3.54 * side - wagonFrameCenter(cab),
      wagonDepthY(side * 1.415, depth),
      2.6,
    );
    legends.add(
      { text: '15 000 kg', fill: 0xd7cba8, anchor: [0.5, 0.5] },
      wallSpec(anchor, angle, side, 0.1 / 32),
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
    door: g10IsOpen(variant) ? 1 : 0,
    wheelAngle: 0,
  };
}

type G10Context = {
  mark: Railway;
  number?: string;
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
    spokes: new ModelLayer(),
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
  mark,
  number,
}: G10Context) {
  paintLayer(
    object,
    parts.filter((p) => !isRoof(p) && !g10MovingPart(p)),
    materials,
    sideView,
  );
  if (!g10IsChassis(variant))
    addLettering(object, angle, sideView, cab, depth, mark, number);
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
