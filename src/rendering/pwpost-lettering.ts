import { coachPlates } from './coach-plates';
import { wagonLegends } from './goods-wagon-lettering';
import type { Container } from 'pixi.js';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';

const LEGENDS: [string, number, number, number][] = [
  ['2678', -3.49, 3.18, 0.15],
  ['2678', 3.46, 3.18, 0.15],
  ['Erfurt · PwPost', 0.1, 1.22, 0.075],
  ['Post', -3.51, 2.12, 0.065],
];

export function addPwPostLettering(
  object: Container,
  angle: number,
  sideView: boolean,
) {
  const legends = wagonLegends(object, angle, sideView, coachPlates.pwpost, 1);
  for (const side of [-1, 1])
    for (const [text, x, z, height] of LEGENDS)
      legends.add(
        { text, fill: 0xd8c88e, align: 'center', anchor: [0.5, 1] },
        wallSpec(point(x, side * 1.53, z), angle, side, height / 32),
      );
  legends.mount();
}
