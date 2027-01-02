import { brakeCabPersonnel } from './brake-cab-personnel';
import { placedFlatWagon } from './flat-wagon-model';
import { omkLayer } from './omk-paint';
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
  previewBrakeman?: 1 | -1,
) {
  const object = new Container({ label: 'vehicle:flat:' + v });
  addFlatWagonMotion(object, v, load, omkPalette(materials), angle, side);
  if (previewBrakeman) {
    const crew = brakeCabPersonnel(
      placedFlatWagon(v, load, angle),
      previewBrakeman,
    );
    object.addChild(omkLayer(crew, materials, side));
  }
  const plates = flatPlates(v, mark, number);
  addLettering(wagonLegends(object, angle, side, plates), v, angle, mark);
  return releaseModelResources(object);
}
function addLettering(
  legends: ReturnType<typeof wagonLegends>,
  v: FlatWagonVariant,
  angle: number,
  mark: Railway,
) {
  const s = flatWagonSpec(v);
  if (v.startsWith('seg')) return segEnds(legends, s, angle);
  if (/^(mffe|bay|sax|elgm|eloqr)/.test(v)) return legends.mount();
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

function segEnds(
  legends: ReturnType<typeof wagonLegends>,
  s: ReturnType<typeof flatWagonSpec>,
  angle: number,
) {
  for (const end of [-1, 1]) {
    const x = end * (s.halfDeck + 0.044) - s.bodyShift;
    legends.add(
      { text: 'Südd. Eisenb.-Ges.', fill: 0xe7e1d1, anchor: [0.5, 0.5] },
      wallSpec(
        point(s.cab && end > 0 ? -0.94 : 0, x, 1.74),
        angle - Math.PI / 2,
        end,
        0.045 / 32,
      ),
    );
  }
  return legends.mount();
}
