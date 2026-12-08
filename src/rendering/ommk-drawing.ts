import { Container } from 'pixi.js';
import { addOmmkMotion } from './ommk-motion';
import { omkPalette } from './omk-paint';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { ommkSpec, type OmmkVariant } from './ommk-spec';
import type { MaterialPalette } from './coal-materials';
export function createOmmk(
  v: OmmkVariant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  fill = 1,
) {
  const object = new Container({ label: `vehicle:ommk:${v}` });
  addOmmkMotion(object, v, omkPalette(materials), angle, side, fill);
  lettering(object, v, angle, side);
  return object;
}
function lettering(
  object: Container,
  v: OmmkVariant,
  angle: number,
  side: boolean,
) {
  const spec = ommkSpec(v),
    x = -2.68 - spec.center;
  const legends = createLegends(object, side);
  for (const s of [-1, 1])
    legends.add(
      {
        text: spec.high
          ? 'Kattowitz\n33231\nOtmmk[u]'
          : 'Essen\n349782\nOmmk[u]',
        font: 'plain',
        fill: 0xe6e1d1,
        align: 'center',
        anchor: [0.5, 0.5],
      },
      wallSpec(point(x, s * 1.5, 1.83), angle, s, 0.11 / 32),
    );
  legends.mount();
}
