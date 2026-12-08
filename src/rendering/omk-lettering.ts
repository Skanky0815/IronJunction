import { wagonDepthY } from './wagon-depth-layout';
import type { Container } from 'pixi.js';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { OMK } from './omk-geometry';

const LETTERING = [
  ['Cöln', -1.35, 1.98, 0.15],
  ['82208', -1.35, 1.72, 0.18],
  ['Omk', -1.35, 1.47, 0.13],
  ['15 000 kg', -2.72, 2.08, 0.09],
  ['Radst. 4,0 m', -2.72, 1.89, 0.08],
] as const;

export function addOmkLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  depth: number,
) {
  const legends = createLegends(object, sideView, 0.25);
  for (const side of [-1, 1])
    for (const [text, x, z, size] of LETTERING)
      legends.add(
        { text, fill: 0xe3d6b8 },
        wallSpec(
          point(side * x - OMK.center, wagonDepthY(side * 1.38, depth), z),
          angle,
          side,
          size / 32,
        ),
      );
  legends.mount();
}
