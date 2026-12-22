import { railwayCodes, type Railway } from '../shared/railways';
import { flatPlates } from './goods-wagon-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { releaseHrmzResources as releaseModelResources } from './hrmz-resources';
import { addFlatWagonMotion } from './flat-wagon-motion';
import { Container } from './scene';
import { omkPalette } from './omk-paint';
import {
  flatWagonSpec,
  type FlatWagonLoad,
  type FlatWagonVariant,
} from './flat-wagon-spec';
import { point } from './modular/assembly';
import { wallSpec } from './lettering/lettering';
import type { MaterialPalette } from './coal-materials';
export function createFlatWagon(
  v: FlatWagonVariant,
  load: FlatWagonLoad,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  mark: Railway = 'preussen',
  number?: string,
) {
  const object = new Container({ label: 'vehicle:flat:' + v });
  addFlatWagonMotion(object, v, load, omkPalette(materials), angle, side);
  addLettering(object, v, angle, side, mark, number);
  return releaseModelResources(object);
}
function addLettering(
  object: Container,
  v: FlatWagonVariant,
  angle: number,
  side: boolean,
  mark: Railway,
  number?: string,
) {
  const s = flatWagonSpec(v);
  const plates = flatPlates(v, mark, number);
  const legends = wagonLegends(object, angle, side, plates);
  if (v.startsWith('bay') || s.variant === 'sax15') return legends.mount();
  for (const sign of [-1, 1])
    for (const label of flatWagonLabels(s.rail, mark))
      legends.add(
        {
          text: label.text,
          font: 'plain',
          fill: 0xe7e1d1,
          anchor: [0.5, 0.5],
        },
        wallSpec(
          letteringPoint(s, label.x, sign),
          angle,
          sign,
          label.height / 32,
        ),
      );
  legends.mount();
}

const flatWagonLabels = (rail: boolean, mark: Railway) => [
  {
    text: (mark === 'preussen' ? 'COELN  ' : '') + (rail ? '34821' : '34711'),
    x: 0,
    height: rail ? 0.1 : 0.14,
  },
  { text: 'Sml   15000 kg', x: -3, height: 0.075 },
  { text: railwayCodes[mark], x: 3, height: 0.085 },
];

function letteringPoint(
  s: ReturnType<typeof flatWagonSpec>,
  x: number,
  sign: number,
) {
  return point(x - s.shift, sign * (s.halfWidth + 0.045), s.rail ? 1.1 : 1.48);
}
