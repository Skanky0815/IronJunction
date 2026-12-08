import { expressModelX } from './express-coach-layout';
import { EXPRESS_IDENTITIES } from './express-coach-spec';
import { EXPRESS_NUMBER_PLATE as PLATE } from './express-coach-badges';
import type { Container } from 'pixi.js';
import { point } from './modular/assembly';
import { createLegends, wallSpec } from './lettering/lettering';
import type { ExpressVariant } from './express-coach-spec';

export function expressLettering(
  object: Container,
  variant: ExpressVariant,
  angle: number,
  sideView: boolean,
) {
  const legends = createLegends(object, sideView);
  for (const side of [-1, 1])
    for (const [text, x, z, height, fill, anchor = 1] of labels(variant))
      legends.add(
        { text, fill, align: 'center', anchor: [0.5, anchor] },
        wallSpec(
          point(
            expressModelX(variant, x),
            side * (anchor === 0.5 ? PLATE.y + 0.015 : 1.59),
            z,
          ),
          angle,
          side,
          height / 32,
        ),
      );
  legends.mount();
}
type Legend = [string, number, number, number, number, number?];
function labels(v: ExpressVariant): Legend[] {
  const spec = EXPRESS_IDENTITIES[v];
  return [
    [spec.number, PLATE.x, PLATE.z, 0.16, 0xe2c77e, 0.5],
    [spec.leftClass, -5.8, 1.93, 0.21, 0xe1e1d4],
    [spec.rightClass, 6.1, 1.93, 0.21, 0xe1e1d4],
    [`${spec.city} ${spec.number}`, 0.65, 1.18, 0.08, 0xd7c18e],
    ...(v === 'b4u'
      ? [
          ['P.St.E.V.', -3.6, 1.62, 0.09, 0xd7c18e] as Legend,
          ['P.St.E.V.', 4.7, 1.62, 0.09, 0xd7c18e] as Legend,
        ]
      : []),
  ];
}
