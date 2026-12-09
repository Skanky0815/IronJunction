import { omkLayer } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
import { placedIic13 } from './iic13-model';
import { iic13MovingPart } from './iic13-gear';
import { IIC13_DOOR_TRAVEL } from './iic13-spec';
import type { MaterialPalette } from './coal-materials';
import type { Container } from 'pixi.js';
import type { CargoDoors } from '../simulation/cargo-doors';
export function iic13Moving(object: Container, palette: MaterialPalette) {
  const layers = placedIic13()
    .filter((p) => iic13MovingPart(p.id))
    .map((part) => {
      const layer = omkLayer([part], palette, false);
      object.addChild(layer);
      return {
        layer,
        x: part.position.x,
        side: Number(part.id.split(':').at(-1)),
        door: part.id.startsWith('iic13:door:'),
      };
    });
  return { layers, phase: NaN, yaw: NaN, door: NaN, side: NaN };
}
export function moveIic13(
  moving: ReturnType<typeof iic13Moving>,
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
    const offset = p.door
      ? Math.max(0, Math.min(1, open)) * IIC13_DOOR_TRAVEL
      : 0;
    p.layer.position.set(Math.cos(yaw) * offset, Math.sin(yaw) * offset);
    const model = gpuModelOf(p.layer);
    model?.place(0, 0, yaw);
    if (!p.door) model?.roll(phase, p.x, 0.5);
  }
  return true;
}
