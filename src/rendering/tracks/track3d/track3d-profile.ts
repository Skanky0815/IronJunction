import { RAIL_LEVEL } from '../../track-style';
import { SLEEPER } from '../sleeper-model';
import { TRACK_GAUGE } from '../../../simulation/trackwork';

export const RAIL_TOP = 0;
export const RAIL_PROFILE = {
  height: 0.134,
  head: 0.067,
  headDepth: 0.038,
  web: 0.014,
  foot: 0.11,
  footDepth: 0.014,
  plate: 0.016,
};
export const SLEEPER_3D = {
  top: -(RAIL_PROFILE.height + RAIL_PROFILE.plate),
  height: SLEEPER.height,
  length: SLEEPER.length,
  width: SLEEPER.width,
};
export const BALLAST = {
  surface: SLEEPER_3D.top - 0.025,
  slope: 1.5,
  crest: { ballast: 1.8, sand: 2.65 },
  ground: -RAIL_LEVEL,
};
export const HALF_GAUGE_3D = TRACK_GAUGE / 2;
export const RAIL_COLORS = {
  head: 0xb7b8ae,
  web: 0x6e5444,
  foot: 0x5d4a3d,
  plate: 0x3f3c36,
};
export const BED_FILL = { sand: 0xb5a185, ballast: 0x8e7c68 };

export const railCentre = (side: 1 | -1) =>
  side * (HALF_GAUGE_3D + RAIL_PROFILE.head / 2);
