import { Text } from 'pixi.js';
import { point, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { liveProject } from './gpu/gpu-model';
import { currentLift } from './gpu/gpu-routing';

export function signalPlate(id: string, scale: number, fill: number) {
  const text = new Text({
    text: id,
    style: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fontWeight: '600',
      fill,
    },
  });
  text.anchor.set(0.5);
  text.scale.set(scale);
  return text;
}

export function placePlate(
  text: Text,
  anchor: Vec3,
  yaw: number,
  rotation: number,
  scale: number,
) {
  const facing =
    -Math.sin(yaw) * Math.sin(rotation) + Math.cos(yaw) * Math.cos(rotation);
  const at = transform(anchor, point(), yaw),
    p = liveProject({ ...at, z: at.z + currentLift() });
  text.position.set(p.x, p.y);
  text.rotation = -rotation;
  text.visible = facing > 0.15;
  text.scale.set(scale * Math.max(0, facing), scale);
}
