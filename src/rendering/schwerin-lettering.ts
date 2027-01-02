import type { Container } from './scene';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import {
  compartmentX,
  schwerinNumber,
  type SchwerinKey,
} from '../shared/schwerin';
import { COACH_TEMPLATES } from '../shared/coach-templates';
const gold = 0xf4d388,
  white = 0xfff9ed;
type Line = [string, number, number, number, number, number];
function inscriptions(
  key: SchwerinKey,
  number?: string,
  classes = true,
): Line[] {
  const n = number ?? schwerinNumber(key)!;
  if (key === 'mffepw3')
    return [
      ['Mecklenburg', 0.45, 1.55, 2.88, 0.12, gold],
      ['Schwerin', 0.45, 1.55, 2.72, 0.1, gold],
      [n, 0.45, 1.55, 2.48, 0.15, gold],
    ];
  if (key === 'mffed3i')
    return [
      [n, 0, 1.51, 3.019, 0.19, gold],
      ...[-3.8, 3.8].map((x): Line => ['4', x, 1.51, 1.775, 0.24, white]),
      ['M.F.F.E.   Schwerin', 0, 1.48, 1.42, 0.076, 0x423e37],
    ];
  return [
    [n, -0.45, 1.485, 3.23, 0.2, gold],
    ...Array.from(classes ? 'ABCDEF' : '').flatMap((_, i): Line[] => {
      const x = (compartmentX(i) * COACH_TEMPLATES.mffec3.length) / 12;
      return [
        ['3', x, 1.515, 1.85, 0.22, white],
        ['ABCDEF'[5 - i], x, 1.515, 1.62, 0.11, white],
      ];
    }),
  ];
}
export function schwerinLettering(
  car: Container,
  key: SchwerinKey,
  angle: number,
  profile: boolean,
  number?: string,
  classes = true,
  sides = [-1, 1],
) {
  const letters = createLegends(car, profile, 0.12);
  for (const side of sides) {
    for (const [text, x, y, z, h, fill] of inscriptions(key, number, classes)) {
      letters.add(
        { text, fill, anchor: [0.5, 0.5] },
        wallSpec(point(x, y * side, z), angle, side, h / 32),
      );
    }
  }
  letters.mount();
}
