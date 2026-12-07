import { omkLayer } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
import { placedGml } from './gml-model';
import type { MaterialPalette } from './coal-materials';
import type { Container } from 'pixi.js';
import type { CargoDoors } from '../simulation/cargo-doors';
export const gmlMovingPart = (id: string) =>
  /^flat:gml-door:-?1$/.test(id) || id.includes(':wheel-spokes:');
export function gmlMoving(
  object: Container,
  cab: boolean,
  palette: MaterialPalette,
) {
  const layers = placedGml(cab)
    .filter((p) => gmlMovingPart(p.id))
    .map((part) => {
      const layer = omkLayer([part], palette, false);
      object.addChild(layer);
      return {
        layer,
        x: part.position.x,
        side: Number(part.id.split(':').at(-1)),
        door: part.id.includes('gml-door:'),
      };
    });
  return { layers, cab, phase: NaN, yaw: NaN, door: NaN, side: NaN };
}
export function moveGml(
  moving: ReturnType<typeof gmlMoving>,
  yaw: number,
  phase: number,
  doors: CargoDoors,
) {
  if (
    moving.phase === phase &&
    moving.yaw === yaw &&
    moving.door === doors.door &&
    moving.side === doors.doorSide
  )
    return false;
  Object.assign(moving, { phase, yaw, door: doors.door, side: doors.doorSide });
  for (const p of moving.layers) {
    const open = !doors.doorSide || doors.doorSide === p.side ? doors.door : 0;
    const offset = p.door ? -Math.max(0, Math.min(1, open)) * 2.24 : 0;
    p.layer.position.set(Math.cos(yaw) * offset, Math.sin(yaw) * offset);
    const model = gpuModelOf(p.layer);
    model?.place(0, 0, yaw);
    if (!p.door) model?.roll(phase, p.x, 0.5);
  }
  return true;
}
