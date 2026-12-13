import type { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { omkDoors } from './omk-doors';
import { OMK } from './omk-geometry';
import { wagonDepthLayout } from './wagon-depth-layout';
import { point, transform } from './modular/assembly';
import { omkLayer } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';

export function omkGpuDoors(
  near: ModelLayer,
  far: ModelLayer,
  palette: MaterialPalette,
  angle: number,
  depth: number,
) {
  const doors = doorLayers(near, far, palette, angle, depth);
  return (open: number, doorSide: number, yaw: number) => {
    for (const d of doors) {
      const pose = omkDoorPose(d.pivot, d.side, d.leaf, open, doorSide, yaw);
      d.layer.position.set(pose.x, pose.y);
      gpuModelOf(d.layer)!.place(0, 0, pose.angle);
    }
  };
}

function doorLayers(
  near: ModelLayer,
  far: ModelLayer,
  palette: MaterialPalette,
  angle: number,
  depth: number,
) {
  const front = Math.cos(angle) >= 0 ? 1 : -1;
  return wagonDepthLayout(omkDoors(), depth).map((p) => {
    const side = Number(p.id.split(':')[2]),
      leaf = Number(p.id.split(':')[3]);
    const pivot = transform(
      point(p.origin.x - OMK.center, p.origin.y, p.origin.z),
      point(),
      angle,
    );
    const layer = omkLayer([{ ...p, position: pivot, angle }], palette, false);
    (side === front ? near : far).addChild(layer);
    return { side, leaf, pivot, layer };
  });
}

export function omkDoorPose(
  pivot: { x: number; y: number; z: number },
  side: number,
  leaf: number,
  open: number,
  doorSide: number,
  yaw: number,
) {
  const swing =
    !doorSide || side === doorSide
      ? -leaf * side * Math.max(0, Math.min(1, open)) * Math.PI * 0.48
      : 0;
  const origin = transform(pivot, point(), yaw);
  const rotated = transform(pivot, point(), yaw + swing);
  return {
    x: origin.x - rotated.x,
    y: origin.y - rotated.y,
    angle: yaw + swing,
  };
}
