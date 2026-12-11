import type { Container } from 'pixi.js';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';

const LETTERING = [
  ['Pferdewagen', -0.17, 3.24, 0.085],
  ['30871', -0.95, 1.86, 0.16],
  ['Bodenfl. 22,3 qm', -4.0, 3.18, 0.06],
  ['6 Pferde', -4.0, 3.06, 0.06],
] as const;

export function pfwLettering(
  root: Container,
  angle: number,
  sideView: boolean,
) {
  const legends = createLegends(root, sideView, 0.25);
  for (const side of [-1, 1])
    for (const [text, x, z, size] of LETTERING)
      legends.add(
        {
          text,
          font: 'plain',
          fill: 0xe7e1d1,
          align: 'center',
          anchor: [0.5, 0.5],
        },
        wallSpec(point(side * x, side * 1.425, z), angle, side, size / 32),
      );
  legends.mount();
}
