import type { Container } from 'pixi.js';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { IIC13_SHIFT } from './iic13-spec';

const LETTERING = [
  ['Breslau', -3.5, 2.12, 0.15],
  ['11190', -3.5, 1.86, 0.18],
  ['Ladegew. 15 000 kg', -1.45, 2.08, 0.075],
  ['Tragf. 15 750 kg', -1.45, 1.92, 0.075],
] as const;

export function iic13Lettering(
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
        wallSpec(
          point(side * x - IIC13_SHIFT, side * 1.425, z),
          angle,
          side,
          size / 32,
        ),
      );
  legends.mount();
}
