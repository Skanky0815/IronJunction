import { Graphics, Text } from 'pixi.js';
import type { Container } from 'pixi.js';
import { gpuModelOf } from './gpu-routing';
import { decalOf, turnDecals } from '../live-decals';

export type TurnMarker = { label: string; draw: (angle: number) => Graphics };
const turned = new WeakMap<Container, number>();

function turnTree(node: Container, yaw: number) {
  if (node instanceof Graphics) gpuModelOf(node)?.place(0, 0, yaw);
  if (node instanceof Text) {
    const decal = decalOf(node);
    if (decal) turnDecals([decal], yaw);
  }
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
