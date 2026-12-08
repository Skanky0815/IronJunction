import type { Container } from 'pixi.js';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';

export function addPwLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  side: number,
  mark = 'Pw',
) {
  const legends = createLegends(object, sideView),
    local = point(0.1, wagonDepthY(side * 1.52, WAGON_ART_DEPTH), 1.95);
  legends.add(
    {
      text: 'Halle 4095\n' + mark,
      fill: 0xd9cfaf,
      align: 'center',
      anchor: [0.5, 1],
    },
    wallSpec(local, angle, side, 0.11 / 32),
  );
  legends.mount();
}
