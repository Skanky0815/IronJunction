import type { Container } from 'pixi.js';
import { coachLegends, coachText } from './compartment-coach-lettering';
import type { CoachLivery } from './compartment-coach-spec';
import { point } from './modular/assembly';
import { liveDecal, wallSpec } from './live-decals';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';

export function addGpuCoachLettering(
  car: Container,
  variant: CoachLivery,
  length: number,
  classes: boolean,
) {
  for (const side of [-1, 1]) {
    for (const [value, x, z, h] of coachLegends(variant, classes)) {
      const text = coachText(value);
      text.anchor.set(0.5, 1);
      car.addChild(text);
      const local = point(
        (x * length) / 12,
        wagonDepthY(side * 1.52, WAGON_ART_DEPTH),
        z,
      );
      liveDecal(text, wallSpec(local, 0, side, h / 32));
    }
  }
}
