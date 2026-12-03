import { STATION_MODULES } from './station-model';
import type { StationModule } from './station-model';

export const ROOF_OVERHANG = 0.55;
export const ROOF_THICKNESS = 0.07;
export const RAFTER_RADIUS = 0.065;
export type StationRoofLayout = {
  run: number;
  span: number;
  half: number;
  from: number;
  to: number;
  supportInset: number;
  eave: number;
  rise: number;
  exposed: [boolean, boolean];
};
export function stationRoofLayout(m: StationModule): StationRoofLayout {
  const d = STATION_MODULES[m.kind];
  const run = d.frontGable ? d.depth : d.width;
  const exposed: [boolean, boolean] = d.frontGable
    ? [true, true]
    : [m.left, m.right];
  const span = d.frontGable ? d.width : d.depth;
  return {
    run,
    span,
    half: span / 2 + ROOF_OVERHANG,
    from: -run / 2 - (exposed[0] ? ROOF_OVERHANG : 0),
    to: run / 2 + (exposed[1] ? ROOF_OVERHANG : 0),
    supportInset: d.frontGable ? ROOF_OVERHANG : 0,
    eave: 0.38 + d.floors * 3,
    rise: d.rise,
    exposed,
  };
}
export function roofHeight(
  span: number,
  eave: number,
  rise: number,
  y: number,
) {
  return eave + rise * (1 - Math.abs(y) / (span / 2));
}
export const roofZ = (r: StationRoofLayout, y: number) =>
  roofHeight(r.span, r.eave, r.rise, y);
export const rafterZ = (r: StationRoofLayout, y: number) =>
  roofZ(r, y) -
  ROOF_THICKNESS -
  RAFTER_RADIUS * Math.hypot(1, (2 * r.rise) / r.span);
