import { point, type Part } from './modular/assembly';
import { IIC13_GEOMETRY as G } from '../shared/iic13-geometry';
export { IIC13_GEOMETRY as IIC13 } from '../shared/iic13-geometry';
export type Iic13Motion = { door: number; doorSide?: number };
export const stillIic13 = (): Iic13Motion => ({ door: 0 });
export const IIC13_SHIFT = (G.frameFront + G.frameRear) / 2;
export const IIC13_DOOR_TRAVEL = 1.87;
export const iic13FrameEnd = (end: number) => end * (G.length / 2 - 0.65);
export const iic13AxleX = (index: number) =>
  index * G.axleSpacing - IIC13_SHIFT;
export const iic13Part = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: 'iic13:' + id, parent: 'iic13', origin, shapes });
export function iic13Adopt(parts: Part[], dx = 0): Part[] {
  return parts.map((p) => ({
    ...p,
    id: p.id.replace(/^(g10|flat):/, 'iic13:'),
    parent: 'iic13',
    origin: point(p.origin.x + dx - IIC13_SHIFT, p.origin.y, p.origin.z),
  }));
}
