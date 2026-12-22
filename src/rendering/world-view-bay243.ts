import { BAY243 as B } from '../shared/bay243';
import { placedBay243, bay243Plates } from './bay243';
import { wagonLegends } from './goods-wagon-lettering';
import { rigidWagonScene } from './world-view-rigid-wagon';
import { bogieTrackPose } from './cc-track-pose';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { omkPalette } from './omk-paint';
import { pwBounds } from './pw-vehicle';
export const bay243Palette = (m: MaterialPalette) => ({
  ...omkPalette(m),
  coachPaint: m.timber ?? m.sawmillBoard,
});
export function createWorldBay243(m: MaterialPalette, w: WheelPhases) {
  return rigidWagonScene(bay243Palette(m), w, {
    kind: 'bay243',
    parts: () => placedBay243(),
    pose: (s, v) => bogieTrackPose(s, v, B.axleBase / 2),
    bounds: (_, angle) => pwBounds(angle, true),
    lettering: (object, v) =>
      wagonLegends(object, 0, false, bay243Plates(v.number)).mount(),
  });
}
