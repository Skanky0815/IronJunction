import type { Network, Point } from '../shared/types';
export type Bounds = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};
export type River = {
  curves: number[][];
  waterHalf: number;
  bed: number;
  water: number;
  bank: number;
  shore: number;
  step: number;
};
export type Basin = {
  head: number;
  reach: number;
  width: number;
  west: number;
  east: number;
  inset: number;
};
export const VIADUCT_HALF_WIDTH = 4;
export type Opening = Point & {
  halfWidth: number;
  halfDepth: number;
  archMargin?: number;
};
export type Terrace = {
  anchor: string;
  openings: Opening[];
  relief?: (n: Network) => ((p: Point) => number) | undefined;
};
export type Terrain = {
  terrace?: Terrace;

  raster?: { bounds: Bounds; metersPerPixel: number; blur: number };
  rivers?: readonly River[];
  basin?: Basin;
  quayView?: { north: number; southMargin: number };
};
export const lowlandProfile = {
  waterHalf: 11,
  bed: -1.1,
  water: -0.45,
  bank: 2.8,
  shore: 4,
  step: 2,
};
export type ApproachView = {
  edge: string;
  span: number;
  inset: number;
  limit: number;
  start: number;
  transition: number;
  margin: number;
  extraMargin: number;
  shift: number;
  extraShift: number;
};

export function woodEdge(a: number, x: number) {
  return 0.82 + 0.12 * Math.sin(a * 3 + x) + 0.1 * Math.cos(a * 5 - x);
}
