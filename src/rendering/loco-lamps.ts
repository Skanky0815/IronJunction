import type { Graphics } from 'pixi.js';
import type { Consist } from '../shared/types';
import { facesViewer } from './modular/assembly';
import { gpuDaylight } from './gpu/gpu-daylight';

export type LampSpot = { end: number; side: number; red: boolean };

export const isTailLocomotive = (consist: Consist, vehicleId: string) =>
  consist.movementMode === 'train' && consist.vehicleIds.at(-1) === vehicleId;

export function locoLampSpots(
  facing: number,
  mode: string,
  tail = false,
): LampSpot[] {
  const white =
    mode === 'train'
      ? [-1, 1].map((side) => ({ end: facing, side, red: false }))
      : [-1, 1].map((end) => ({ end, side: facing, red: false }));
  const red = tail
    ? [-1, 1].map((side) => ({ end: -facing, side, red: true }))
    : [];
  return [...white, ...red];
}

export function paintLamp(
  g: Graphics,
  x: number,
  y: number,
  red: boolean,
  size = 1,
) {
  const night = gpuDaylight().glow;
  if (night > 0)
    g.circle(x, y, 0.55 * size).fill({
      color: red ? 0xff5a3c : 0xffd484,
      alpha: 0.18 * night,
    });
  g.circle(x, y, 0.2 * size).fill({
    color: red ? 0xff5a3c : 0xffd484,
    alpha: 0.22 + 0.3 * night,
  });
  g.circle(x, y, 0.085 * size).fill(red ? 0xe0412a : 0xffedb5);
}

export const lampFacesViewer = (end: number, angle: number) =>
  facesViewer({ x: end * Math.cos(angle), y: end * Math.sin(angle), z: 0 }) >
  -0.05;
