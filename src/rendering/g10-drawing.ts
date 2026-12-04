import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { cacheFlat } from './gpu/gpu-routing';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { g10DoorLayers } from './g10-moving-drawing';
import {
  g10MovingPart,
  registerG10Motion,
  updateG10Motion,
} from './g10-animation';
import { wagonFrameCenter } from './goods-wagon-frame';
import { Container, Graphics, Text, Matrix } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { g10SideProject, paintG10Side } from './g10-side-view';
import type { PlacedPart } from './modular/assembly';
import { placedG10Parts, g10IsChassis, g10HasCab } from './g10-model';
import type { G10Variant } from './g10-model';
import { paintAssemblyParts } from './modular/drawing';
import { point, project, transform } from './modular/assembly';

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

function addLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  offset: number,
  depth: number,
) {
  if (gpuActive() && !sideView)
    return addLiveG10Lettering(object, angle, offset, depth);
  if (Math.abs(Math.cos(angle)) < 0.25) return;
  const side = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [text, z, size] of [
    ['K.P.E.V.', 2.45, 0.18],
    ['Gm 41 204', 2.16, 0.15],
    ['15 000 kg', 1.84, 0.1],
  ] as const) {
    const label = wagonLabel(text);
    const p = (sideView ? g10SideProject : project)(
      transform(
        point(side * -2.96 + offset, wagonDepthY(side * 1.47, depth), z),
        point(),
        angle,
      ),
    );
    const k = size / 32;
    label.setFromMatrix(letteringMatrix(angle, side, k, p, sideView));
    object.addChild(label);
  }
}

function wagonLabel(text: string) {
  return new Text({
    text,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xd7cba8,
      fontWeight: 'bold',
    },
  });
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

function letteringMatrix(
  angle: number,
  side: number,
  k: number,
  p: { x: number; y: number },
  sideView: boolean,
) {
  return new Matrix(
    side * Math.cos(angle) * k,
    side * Math.sin(angle) * k,
    0,
    k * (sideView ? 1 : 0.55),
    p.x,
    p.y,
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

const G10_LETTERING = [
  ['K.P.E.V.', 2.45, 0.18],
  ['Gm 41 204', 2.16, 0.15],
  ['15 000 kg', 1.84, 0.1],
] as const;
function addLiveG10Lettering(
  object: Container,
  angle: number,
  offset: number,
  depth: number,
) {
  for (const side of [-1, 1])
    for (const [text, z, size] of G10_LETTERING) {
      const label = wagonLabel(text);
      const local = point(
        side * -2.96 + offset,
        wagonDepthY(side * 1.47, depth),
        z,
      );
      liveDecal(label, wallSpec(local, angle, side, size / 32));
      object.addChild(label);
    }
}
