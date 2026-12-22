import { placedBay339, bay339Plates } from './bay339';
import { type Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from './goods-wagon-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { Container } from './scene';
import type { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { point, transform } from './modular/assembly';
import { project } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { placedHrmz } from './hrmz-model';
import { coachLayer, paintCoachLayer } from './compartment-coach-paint';
import { gpuActive, gpuModelOf } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { HrmzPose } from './hrmz-spec';
export function hrmzMovingWagon(
  cab: boolean,
  stowed: boolean,
  palette: MaterialPalette,
  side: boolean,
  mark: Railway = 'preussen',
  bayNumber?: string,
) {
  const object = new Container(),
    parts = bayNumber
      ? placedBay339(stowed, 0, 0, cab)
      : placedHrmz(0, 0, stowed, cab),
    gpu = gpuActive() && !side;
  const bodyParts = parts.filter(bodyPart);
  const bolsterParts = parts.filter((p) => p.id.endsWith(':bolster'));
  const body = coachLayer(bodyParts, palette, side),
    bolster = coachLayer(bolsterParts, palette, side);
  const layer = (part: PlacedPart) => coachLayer([part], palette, side);
  const wheels = parts
    .filter(spokes)
    .map((part) => ({ part, layer: layer(part) }));
  object.addChild(body, bolster, ...wheels.map((w) => w.layer));
  const plates = bayNumber
    ? bay339Plates(bayNumber, cab)
    : ownedPlate(goodsPlates.hrmz, mark);
  wagonLegends(object, 0, side, plates).mount();
  const fixed = { object, body, bodyParts, palette, side, gpu };
  return movingHandle({ ...fixed, bolster, bolsterParts, wheels });
}
function bodyPart(p: PlacedPart) {
  return !p.id.endsWith(':bolster') && !spokes(p);
}
type MovingLayers = {
  object: Container;
  body: ModelLayer;
  bolster: ModelLayer;
  wheels: { part: PlacedPart; layer: ModelLayer }[];
  bodyParts: PlacedPart[];
  bolsterParts: PlacedPart[];
  palette: MaterialPalette;
  side: boolean;
  gpu: boolean;
};
function movingHandle(layers: MovingLayers) {
  let last = '';
  return {
    object: layers.object,
    update(pose: HrmzPose, phase: number, relative: number) {
      const key = `${pose.x}/${pose.y}/${pose.angle}/${phase}/${relative}`;
      if (key === last) return false;
      last = key;
      moveWagon(layers, pose, phase, relative);
      return true;
    },
  };
}
function moveWagon(
  layers: MovingLayers,
  pose: HrmzPose,
  phase: number,
  relative: number,
) {
  const { object, bolster, wheels, side, gpu } = layers;
  const p = (side ? g10SideProject : project)(point(pose.x, pose.y));
  object.position.set(p.x, p.y);
  if (gpu) {
    turnObject(object, pose.angle);
    gpuModelOf(bolster)?.place(0, 0, pose.angle + relative);
    for (const w of wheels)
      gpuModelOf(w.layer)?.roll(phase, w.part.position.x, 0.5);
  } else paintMoving(layers, pose.angle, relative, phase);
}
const spokes = (p: { id: string }) => p.id.includes(':wheel-spokes:');
function orient(parts: PlacedPart[], angle: number, phase = 0) {
  return parts.map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
    shapes: phase
      ? p.shapes.map((s) =>
          s.kind === 'tube'
            ? { ...s, from: roll(s.from, phase), to: roll(s.to, phase) }
            : s,
        )
      : p.shapes,
  }));
}
function roll(p: ReturnType<typeof point>, phase: number) {
  return point(
    p.x * Math.cos(phase) - (p.z - 0.5) * Math.sin(phase),
    p.y,
    0.5 + p.x * Math.sin(phase) + (p.z - 0.5) * Math.cos(phase),
  );
}
function paintMoving(
  layers: MovingLayers,
  angle: number,
  relative: number,
  phase: number,
) {
  const { body, bolster, wheels, bodyParts, bolsterParts, palette, side } =
    layers;
  paintStatic(body, bodyParts, palette, angle, side);
  paintStatic(bolster, bolsterParts, palette, angle + relative, side);
  for (const w of wheels)
    paintCoachLayer(w.layer, orient([w.part], angle, phase), palette, side);
}

const painted = new WeakMap<ModelLayer, number>();
function paintStatic(
  layer: ModelLayer,
  parts: PlacedPart[],
  palette: MaterialPalette,
  angle: number,
  side: boolean,
) {
  if (painted.get(layer) === angle) return;
  painted.set(layer, angle);
  paintCoachLayer(layer, orient(parts, angle), palette, side);
}
