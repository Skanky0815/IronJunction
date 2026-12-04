import { Container, Text, Matrix } from 'pixi.js';
import { gpuActive } from './gpu/gpu-routing';
import {
  gpuCoachDoorLabels,
  updateGpuCoachDoorLabels,
} from './compartment-coach-gpu-door-labels';
import { project, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { COACH_LIVERIES } from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';

export function coachDoorLabels(variant: CoachLivery) {
  if (gpuActive()) return gpuCoachDoorLabels(variant);
  const layer = new Container();
  for (const value of COACH_LIVERIES[variant].classes) {
    const text = new Text({
      text: value,
      resolution: 2,
      style: {
        fontFamily: 'Arial',
        fontSize: 32,
        fill: 0xe7dcb6,
        fontWeight: 'bold',
      },
    });
    text.anchor.set(0.5, 1);
    layer.addChild(text);
  }
  return layer;
}
export function updateCoachDoorLabels(
  layer: Container,
  parts: PlacedPart[],
  side: boolean,
  nearSide: number,
) {
  if (layer.label === 'coach-gpu-door-labels')
    return updateGpuCoachDoorLabels(layer, parts);
  layer.children.forEach((text, i) => {
    const door = parts.find((p) => p.id === `coach:door:${nearSide}:${i}`)!;
    const p = transform(door.anchors!.class, door.position, door.angle);
    const q = (side ? g10SideProject : project)(p),
      k = 0.16 / 32;
    text.visible = nearSide * Math.cos(door.angle) > 0.12;
    text.setFromMatrix(
      new Matrix(
        nearSide * Math.cos(door.angle) * k,
        nearSide * Math.sin(door.angle) * k,
        0,
        k * (side ? 1 : 0.55),
        q.x,
        q.y,
      ),
    );
  });
}
