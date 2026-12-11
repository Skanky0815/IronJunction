import { PFW_GEOMETRY as G } from '../shared/pfw-geometry';

export const PFW_ROOF_HALF = 1.5;
export const PFW_LANTERN = { half: 0.6, foot: 0, side: 0.3, rise: 0.17 };
export const pfwRoofZ = (y: number) =>
  G.eaves + 0.3 * (1 - (y / PFW_ROOF_HALF) ** 2);
export const pfwLanternFoot = () => pfwRoofZ(PFW_LANTERN.half);
export const pfwLanternEaves = () => pfwLanternFoot() + PFW_LANTERN.side;
export const pfwLanternZ = (y: number) =>
  pfwLanternEaves() +
  PFW_LANTERN.rise * (1 - (y / (PFW_LANTERN.half + 0.06)) ** 2);
