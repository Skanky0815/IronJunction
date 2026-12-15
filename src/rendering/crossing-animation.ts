import type { MaterialPalette } from './coal-materials';
import {
  barrierAngle,
  crossingWinchParts,
  WINCH_HEIGHT,
} from './crossing-barrier-model';
import { gpuModelOf, gpuScope } from './gpu/gpu-routing';
import { point, type PlacedPart } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';

export const crossingRotor = (p: PlacedPart) =>
  p.id.endsWith('barrier:boom') || !!p.anchors?.crank;

function rotor(root: Container, part: PlacedPart, palette: MaterialPalette) {
  const layer = new ModelLayer();
  const { x, y, z } = part.position;
  const pivot = part.anchors?.pivot;
  const shapes = pivot ? part.shapes : crossingWinchParts()[1].shapes;
  const local = { ...part, shapes, position: point(0, 0, z), angle: 0 };
  layer.position.set(x, y);
  root.addChild(layer);
  gpuScope(() =>
    paintAssemblyParts(layer, [local], true, palette, true, false),
  );
  const model = gpuModelOf(layer)!;
  model.place(0, 0, part.angle);
  return (open: number, crank: number) => {
    if (pivot) model.roll(barrierAngle(open), pivot.x, z + pivot.z);
    else model.roll(crank, 0, z + WINCH_HEIGHT);
  };
}

export function crossingRotors(
  root: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  const rotations = parts
    .filter(crossingRotor)
    .map((p) => rotor(root, p, palette));
  return (open: number, crank: number) => {
    for (const rotate of rotations) rotate(open, crank);
  };
}
