import { gpuActive } from './gpu/gpu-routing';
import { detailFaces } from './gpu/gpu-details';
import { paintAssemblyFaces } from './modular/drawing';
import { spokePart } from './wheel-spokes';
import { wagonDepthLayout, WAGON_ART_DEPTH } from './wagon-depth-layout';
import type { Container, Graphics } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { project } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { omkDoors } from './omk-doors';
import { OMK, omkIsFrame } from './omk-geometry';
import type { OmkVariant } from './omk-geometry';
import { paintOmkLayer } from './omk-paint';

type Motion = { door: number; wheelAngle: number };
type Moving = {
  spokes: Graphics;
  near: Graphics;
  far: Graphics;
  variant: OmkVariant;
  palette: MaterialPalette;
  angle: number;
  side: boolean;
  depth?: number;
  door?: number;
  phase?: number;
};
const motions = new WeakMap<Container, Moving>();
export const registerOmkMotion = (object: Container, moving: Moving) =>
  motions.set(object, moving);
export function updateOmkMotion(object: Container, motion: Motion) {
  const moving = motions.get(object);
  if (!moving) return;
  if (moving.phase !== motion.wheelAngle) {
    paintSpokes(moving, motion.wheelAngle);
    moving.phase = motion.wheelAngle;
  }
  if (moving.door !== motion.door && !omkIsFrame(moving.variant)) {
    const parts = doorParts(
        moving.angle,
        motion.door,
        moving.depth ?? WAGON_ART_DEPTH,
      ),
      near = Math.cos(moving.angle) >= 0 ? 1 : -1;
    paintOmkLayer(
      moving.far,
      parts.filter((p) => p.id.startsWith(`omk:door:${-near}:`)),
      moving.palette,
      moving.side,
    );
    paintOmkLayer(
      moving.near,
      parts.filter((p) => p.id.startsWith(`omk:door:${near}:`)),
      moving.palette,
      moving.side,
    );
    moving.door = motion.door;
  }
}
function doorParts(angle: number, open: number, depth: number): PlacedPart[] {
  return wagonDepthLayout(omkDoors(Math.min(1, Math.max(0, open))), depth).map(
    (p) => ({
      ...p,
      position: transform(
        point(p.origin.x - OMK.center, p.origin.y, p.origin.z),
        point(),
        angle,
      ),
      angle: angle + (p.yaw ?? 0),
    }),
  );
}
function paintSpokes({ spokes: g, angle, side }: Moving, phase: number) {
  if (gpuActive() && !side)
    return paintAssemblyFaces(
      g,
      detailFaces([spokePart([-2, 2], phase, -OMK.center)], angle, 0.006),
      {},
    );
  const p = spokeProjection(angle, side);
  g.clear();
  for (const x of [-2, 2])
    for (const side of [-1, 1])
      for (let i = 0; i < 16; i++) {
        const a = phase + (i * Math.PI) / 8,
          from = p(
            x + Math.cos(a) * 0.09,
            side * 0.75,
            0.5 + Math.sin(a) * 0.09,
          ),
          to = p(
            x + Math.cos(a) * 0.412,
            side * 0.75,
            0.5 + Math.sin(a) * 0.412,
          );
        g.moveTo(from.x, from.y).lineTo(to.x, to.y);
      }
  g.stroke({ color: 0x343b34, width: 0.054 });
}

function spokeProjection(angle: number, side: boolean) {
  const projection = side ? g10SideProject : project;
  return (x: number, y: number, z: number) =>
    projection(transform(point(x - OMK.center, y, z), point(), angle));
}
