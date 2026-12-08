import type { Container } from 'pixi.js';
import { COACH_TEXT } from './compartment-coach-lettering';
import { point } from './modular/assembly';
import { createLegends, wallSpec } from './lettering/lettering';
import type { CcVariant } from './cc-spec';

const NUMBERS: Record<CcVariant, string> = {
  cc: 'Erfurt 252',
  ab4: 'Essen 411',
  abcc: 'Erfurt 126',
};

export function addCcLettering(
  car: Container,
  variant: CcVariant,
  angle: number,
  sideView: boolean,
) {
  const legends = createLegends(car, sideView);
  for (const side of [-1, 1])
    legends.add(
      { ...COACH_TEXT, text: NUMBERS[variant] },
      wallSpec(point(0, side * 1.52, 3.22), angle, side, 0.12 / 32),
    );
  legends.mount();
}
