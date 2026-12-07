import { gpuActive, gpuModelOf } from './gpu/gpu-routing';
import { detailFaces } from './gpu/gpu-details';
import { paintAssemblyFaces } from './modular/drawing';
import { spokePart } from './wheel-spokes';
import { Container, Graphics } from 'pixi.js';
import { point, project, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { wagonFrameCenter } from './goods-wagon-frame';

export type G10Motion = { door: number; wheelAngle: number; doorSide?: number };
type Moving = {
  spokes: Graphics;
  doors: Container[];
  angle: number;
  sideView: boolean;
  cab: boolean;
  yaw?: number;
  motion?: G10Motion;
};
const motions = new WeakMap<Container, Moving>();
export const g10MovingPart = (p: PlacedPart) =>
  p.id.includes(':wheel-spokes:') || /^g10:door:-?1$/.test(p.id);
export function registerG10Motion(object: Container, moving: Moving) {
  motions.set(object, moving);
}
export function updateG10Motion(object: Container, motion: G10Motion) {
  const moving = motions.get(object);
  if (!moving) return;
  moveDoors(moving, motion);
  if (moving.motion?.wheelAngle !== motion.wheelAngle)
    paintSpokes(moving, motion.wheelAngle);
  moving.motion = motion;
}
export function orientG10Motion(object: Container, yaw: number) {
  const moving = motions.get(object);
  if (!moving || moving.yaw === yaw) return;
  moving.yaw = yaw;
  if (moving.motion) moveDoors(moving, moving.motion);
}
function moveDoors(moving: Moving, motion: G10Motion) {
  for (const [i, door] of moving.doors.entries()) {
    const side = i === 0 ? -1 : 1;
    const open = !motion.doorSide || motion.doorSide === side ? motion.door : 0;
    const p = transform(
      point(Math.max(0, Math.min(1, open)) * 1.87),
      point(),
      moving.angle + (moving.yaw ?? 0),
    );
    const model = gpuModelOf(door.children[0] as Graphics);
    model?.place(0, 0, moving.yaw ?? 0);
    door.position.set(p.x, p.y);
  }
}
function paintGpuSpokes(
  g: Moving['spokes'],
  angle: number,
  cab: Moving['cab'],
  phase: number,
) {
  const part = spokePart([-2.25, 2.25], phase, -wagonFrameCenter(cab));
  paintAssemblyFaces(g, detailFaces([part], angle, 0.006), {});
}
function paintSpokes(moving: Moving, phase: number) {
  const { spokes: g, angle, sideView, cab } = moving;
  if (gpuActive() && !sideView) return paintGpuSpokes(g, angle, cab, phase);
  const projection = sideView ? g10SideProject : project;
  const p = (x: number, y: number, z: number) =>
    projection(
      transform(point(x - wagonFrameCenter(cab), y, z), point(), angle),
    );
  g.clear();
  for (const x of [-2.25, 2.25])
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
