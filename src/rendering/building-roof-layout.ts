import { point } from './modular/assembly';

export type BuildingRoofProfile = {
  halfLength: number;
  halfDepth: number;
  eave: number;
  rise: number;
  hip: boolean;
  yaw: number;
  hipRun?: number;
  drainX?: number;
};

export function buildingRoofHeight(
  r: BuildingRoofProfile,
  x: number,
  y: number,
) {
  const across = 1 - Math.abs(y) / r.halfDepth;
  const end = r.hip
    ? (r.halfLength - Math.abs(x)) / (r.hipRun ?? r.halfDepth)
    : 1;
  return r.eave + r.rise * Math.min(across, end);
}

export function buildingRoofPoint(
  r: BuildingRoofProfile,
  end: boolean,
  side: number,
  u: number,
  v: number,
) {
  const length = r.halfLength - (r.hip ? (r.hipRun ?? r.halfDepth) * v : 0);
  const across = (u * 2 - 1) * (end ? r.halfDepth * (1 - v) : length);
  return end
    ? point(
        side * (r.halfLength - (r.hipRun ?? r.halfDepth) * v),
        across,
        r.eave + r.rise * v,
      )
    : point(across, side * r.halfDepth * (1 - v), r.eave + r.rise * v);
}
