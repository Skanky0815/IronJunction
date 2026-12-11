import { point, type Part } from './modular/assembly';
export { PFW_GEOMETRY as PFW } from '../shared/pfw-geometry';
import { PFW_GEOMETRY as G } from '../shared/pfw-geometry';
export type PfwMotion = { door: number; doorSide?: number; hatch: number };
export const stillPfw = (): PfwMotion => ({ door: 0, hatch: 1 });
export const pfwOpen = (m: PfwMotion, side: number) =>
  !m.doorSide || m.doorSide === side ? Math.max(0, Math.min(1, m.door)) : 0;
export const PFW_ROW = (G.eaves - G.floor) / 16;
export const PFW_FLAP = G.floor + PFW_ROW * 9;
export const PFW_DOOR_TOP = G.floor + PFW_ROW * 15;
export const PFW_STALLS = [
  { from: 1.55, to: 3.45, open: -1 },
  { from: -3.55, to: -1.75, open: 1 },
];
export const PFW_ATTENDANT = { from: -0.5, to: 0.15 };
export const PFW_WOOD = 0x925745;
export const PFW_DARK_WOOD = 0x694331;
export const PFW_IRON = 0x42483a;
export const pfwFrameEnd = (end: number) => end * (G.length / 2 - 0.65);
export const pfwAxleX = (index: number) => index * G.axleSpacing;
export const pfwPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
  yaw = 0,
): Part => ({ id: 'pfw:' + id, parent: 'pfw', origin, yaw, shapes });
export function pfwOpening(stall: (typeof PFW_STALLS)[number]) {
  const mid = (stall.from + stall.to) / 2;
  return stall.open < 0
    ? { from: stall.from, to: mid }
    : { from: mid, to: stall.to };
}
export function pfwAdopt(parts: Part[], dx = 0): Part[] {
  return parts.map((p) => ({
    ...p,
    id: p.id.replace(/^(g10|flat|iic13):/, 'pfw:'),
    parent: 'pfw',
    origin: point(p.origin.x + dx, p.origin.y, p.origin.z),
  }));
}
