import type { Container } from 'pixi.js';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { gmlSpec } from './gml-spec';

export function gmlLettering(
  root: Container,
  cab: boolean,
  angle: number,
  sideView: boolean,
) {
  const shift = gmlSpec(cab).shift,
    legends = createLegends(root, sideView);
  for (const sign of [-1, 1])
    legends.add(
      {
        text: cab ? 'Erfurt\n8751\nGml' : 'Erfurt\n8835\nGml',
        font: 'plain',
        fill: 0xe7e1d1,
        align: 'center',
        anchor: [0.5, 0.5],
      },
      wallSpec(point(-4.6 - shift, sign * 1.445, 1.88), angle, sign, 0.13 / 32),
    );
  legends.mount();
}
