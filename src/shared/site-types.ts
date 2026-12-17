import type { Point } from './types';

export type PlatformStrip = {
  id: string;
  name: string;
  west: number;
  east: number;
  y: number;
};
export type GroundLevel = { outline: Point[]; height: number };
export type Quay = {
  start: Point;
  length: number;
  angle: number;
  cranes: number[];
};
