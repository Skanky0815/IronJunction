import type { Container } from './scene';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import {
  prussianStudies,
  type PrussianStudy,
} from '../shared/prussian-three-axle';
import { plateX } from './prussian-three-axle';

function signWriter(
  letters: ReturnType<typeof wagonLegends>,
  angle: number,
  s: number,
) {
  return (
    text: string,
    at: number,
    z: number,
    h: number,
    fill: number,
    y = 1.51,
  ) =>
    letters.add(
      { text, fill, anchor: [0.5, 0.5] },
      wallSpec(point(at, s * y, z), angle, s, h / 32),
    );
}
export function platformLettering(
  car: Container,
  key: PrussianStudy,
  angle: number,
  profile: boolean,
  vehicleNumber?: string,
) {
  const { classes, district } = prussianStudies[key];
  const number =
    vehicleNumber?.match(/\d+$/)?.[0] ?? prussianStudies[key].number;
  const x = plateX(key);
  const letters = wagonLegends(car, angle, profile, {
    mark: 'preussenCoach',
    x,
    y: 1.482,
    z: 1.735,
    height: 0.46,
  });
  const cream = 0xfff9ea,
    gold = 0xf5d68a;
  for (const s of [-1, 1]) {
    const add = signWriter(letters, angle, s);
    add(number, x, 3.019, 0.19, gold);
    add(classes[0], -3.8, 1.775, 0.24, cream);
    add(classes[1], 3.8, 1.775, 0.24, cream);
    if (district) add(district + '   ' + number, 0, 1.15, 0.08, gold, 1.39);
  }
  letters.mount();
}
