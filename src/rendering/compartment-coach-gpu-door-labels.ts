import { Container } from 'pixi.js';
import type { Text } from 'pixi.js';
import { coachText } from './compartment-coach-lettering';
import { COACH_LIVERIES } from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';
import type { PlacedPart } from './modular/assembly';
import { transform } from './modular/assembly';
import { liveDecal, turnDecals, wallSpec, decalOf } from './live-decals';

export function gpuCoachDoorLabels(variant: CoachLivery) {
  const layer = new Container();
  layer.label = 'coach-gpu-door-labels';
  for (const side of [-1, 1]) {
    COACH_LIVERIES[variant].classes.forEach((value, i) => {
      const text = coachText(value);
      text.label = `coach:door:${side}:${i}`;
      text.anchor.set(0.5, 1);
      layer.addChild(text);
    });
  }
  return layer;
}
export function updateGpuCoachDoorLabels(
  layer: Container,
  parts: PlacedPart[],
) {
  for (const child of layer.children) {
    const text = child as Text,
      door = parts.find((p) => p.id === text.label)!;
    const side = Number(door.id.split(':')[2]);
    const anchor = transform(door.anchors!.class, door.position, door.angle);
    const spec = {
      ...wallSpec(anchor, 0, side, 0.16 / 32),
      along: door.angle + (side < 0 ? Math.PI : 0),
      normal: door.angle + (side < 0 ? Math.PI : 0),
    };
    const decal = decalOf(text);
    if (!decal) liveDecal(text, spec);
    else {
      Object.assign(decal, spec, { key: '' });
      turnDecals([decal], decal.yaw);
    }
  }
}
