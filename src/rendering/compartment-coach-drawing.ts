import { coachLayer } from './compartment-coach-paint';
import { COACH_TEMPLATES } from '../shared/coach-templates';
import { Container } from 'pixi.js';
import { placedCoachParts } from './compartment-coach-model';
import type { CoachLivery } from './compartment-coach-spec';
import { addCoachLettering } from './compartment-coach-lettering';
import { omkPalette } from './omk-paint';
import type { MaterialPalette } from './coal-materials';

export function createCompartmentCoach(
  variant: CoachLivery,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  length = COACH_TEMPLATES[variant].length,
) {
  const car = new Container(),
    parts = placedCoachParts(variant, angle, length);
  const palette = coachPalette(materials);
  car.addChild(coachLayer(parts, palette, side));
  addCoachLettering(car, variant, angle, side, length);
  car.label = `vehicle:compartment-coach:${variant}${side ? ':side' : ''}`;
  return car;
}

export function coachPalette(materials: MaterialPalette) {
  return {
    ...omkPalette(materials),
    coachPaint: materials.timber ?? materials.sawmillBoard,
    coachRoof: materials.roofingFelt ?? materials.stone,
  };
}
