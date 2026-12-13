import { ModelLayer } from '../model-layer';
import type { Container, Graphics } from '../scene';
import { gpuModelOf } from './gpu-routing';
import { letteringOf } from '../lettering/lettering';

export type TurnMarker = { label: string; draw: (angle: number) => Graphics };
const turned = new WeakMap<Container, number>();

function turnTree(node: Container, yaw: number) {
  if (node instanceof ModelLayer) gpuModelOf(node)?.place(0, 0, yaw);
  letteringOf(node)?.model.place(0, 0, yaw);
  for (const child of node.children) turnTree(child, yaw);
}

function replaceMarker(object: Container, marker: TurnMarker, yaw: number) {
  const old = object.getChildByLabel(marker.label);
  const next = marker.draw(yaw);
  next.label = marker.label;
  next.visible = old?.visible ?? false;
  old?.destroy();
  object.addChild(next);
}

export function turnObject(
  object: Container,
  yaw: number,
  marker?: TurnMarker,
) {
  if (turned.get(object) === yaw) return false;
  turned.set(object, yaw);
  turnTree(object, yaw);
  if (marker) replaceMarker(object, marker, yaw);
  return true;
}
