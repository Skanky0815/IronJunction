import type { Point } from '../shared/types';
import { assemblyAnchor, project } from './modular/assembly';
import { switchLanternParts } from './switch-lantern-model';
import type { LanternSide } from './switch-lantern-symbols';

export function handSwitchHandles(
  side: LanternSide,
  angle: number,
  yaw: number,
  handSide: LanternSide,
) {
  const parts = switchLanternParts(side, angle, yaw, handSide);
  return {
    pivot: project(assemblyAnchor(parts, 'hand-switch-bock', 'pivot')!),
    handle: project(assemblyAnchor(parts, 'hand-switch-lever', 'handle')!),
    weight: project(assemblyAnchor(parts, 'hand-switch-lever', 'weight')!),
  };
}
export function containsHandSwitch(
  p: Point,
  anchors: ReturnType<typeof handSwitchHandles>,
  scale: number,
) {
  const { pivot: a, handle: b, weight } = anchors;
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const length = dx * dx + dy * dy;
  const t = length
    ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length))
    : 0;
  const padding = Math.min(0.18, Math.max(0.065, 4 / scale));
  return (
    Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) <= padding ||
    Math.hypot(p.x - weight.x, p.y - weight.y) <= 0.16 + padding
  );
}
