import { Container } from 'pixi.js';
import type { Text } from 'pixi.js';
import { COACH_TEXT } from './compartment-coach-lettering';
import { gpuActive } from './gpu/gpu-routing';
import {
  createLettering,
  flatMatrix,
  flatText,
  relayLettering,
} from './lettering/lettering';
import type { DecalSpec } from './lettering/lettering';
import { transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';

export type DoorLabel = [id: string, text: string];
const lists = new WeakMap<Container, DoorLabel[]>();
const SIZE = 0.16 / 32;
const sideOf = (id: string) => Number(id.split(':')[2]);

export function doorLabelLayer(labels: DoorLabel[]) {
  const layer = new Container();
  lists.set(layer, labels);
  return layer;
}

function doorSpec(parts: PlacedPart[], id: string): DecalSpec {
  const door = parts.find((p) => p.id === id)!;
  return {
    anchor: transform(door.anchors!.class, door.position, door.angle),
    along: door.angle + (sideOf(id) < 0 ? Math.PI : 0),
    kx: SIZE,
    kz: SIZE,
  };
}

function flatLabels(layer: Container, labels: DoorLabel[]) {
  if (!layer.children.length)
    for (const [id, text] of labels) {
      const label = flatText({ ...COACH_TEXT, text });
      label.label = id;
      layer.addChild(label);
    }
  return layer.children as Text[];
}

export function updateDoorLabels(
  layer: Container,
  parts: PlacedPart[],
  sideView: boolean,
  nearSide: number,
) {
  const labels = lists.get(layer) ?? [];
  if (gpuActive() && !sideView) {
    const lettering = createLettering();
    for (const [id, text] of labels)
      lettering.add({ ...COACH_TEXT, text }, doorSpec(parts, id));
    return relayLettering(layer, lettering);
  }
  for (const label of flatLabels(layer, labels)) {
    const spec = doorSpec(parts, label.label);
    label.visible =
      sideOf(label.label) === nearSide && Math.cos(spec.along) > 0.12;
    label.setFromMatrix(flatMatrix(spec, sideView));
  }
}
