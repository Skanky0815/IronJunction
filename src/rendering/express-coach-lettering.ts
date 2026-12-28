import {
  isSaxCoach,
  saxCoaches,
  saxSigns,
  type SaxCoach,
} from '../shared/sax-express';
import {
  bavarianCoaches,
  isBayCoach,
  type BayVariant,
} from '../shared/bay-express';
import { bayEmblem } from './bay-express';
import { coachPlates } from './coach-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { expressModelX } from './express-coach-layout';
import { EXPRESS_IDENTITIES } from './express-coach-spec';
import {
  EXPRESS_CLASS_DIGIT,
  EXPRESS_CLASS_PLATES as CLASS_X,
  EXPRESS_NUMBER_PLATE as PLATE,
  expressClassDigitBase,
} from './express-coach-badges';
import type { Container } from './scene';
import { point } from './modular/assembly';
import { wallSpec } from './lettering/lettering';
import type { ExpressVariant, ExpressModel } from './express-coach-spec';

export function expressLettering(
  object: Container,
  variant: ExpressModel,
  angle: number,
  sideView: boolean,
  vehicleNumber?: string,
) {
  if (isSaxCoach(variant))
    return saxLettering(object, variant, angle, sideView, vehicleNumber);
  if (isBayCoach(variant))
    return bayLettering(object, variant, angle, sideView);
  return prussianLettering(object, variant, angle, sideView);
}
function prussianLettering(
  object: Container,
  variant: ExpressVariant,
  angle: number,
  sideView: boolean,
) {
  const plate = coachPlates.express(variant);
  const legends = wagonLegends(object, angle, sideView, plate);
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
  const spec = EXPRESS_IDENTITIES[v],
    classBase = expressClassDigitBase();
  return [
    [spec.number, PLATE.x, PLATE.z, 0.16, 0xe2c77e, 0.5],
    [spec.leftClass, CLASS_X[0], classBase, EXPRESS_CLASS_DIGIT, 0xe1e1d4],
    [spec.rightClass, CLASS_X[1], classBase, EXPRESS_CLASS_DIGIT, 0xe1e1d4],
    [`${spec.city} ${spec.number}`, 0.65, 1.18, 0.08, 0xd7c18e],
    ...(v === 'b4u'
      ? [
          ['P.St.E.V.', -2.68, 1.62, 0.09, 0xd7c18e] as Legend,
          ['P.St.E.V.', 3.56, 1.62, 0.09, 0xd7c18e] as Legend,
        ]
      : []),
  ];
}
function bayLettering(
  car: Container,
  v: BayVariant,
  angle: number,
  flat: boolean,
) {
  const plate = bayEmblem(v);
  const legends = wagonLegends(car, angle, flat, plate);
  const { half, centers, number } = bavarianCoaches[v];
  const labels: [string, number, number, number][] = [
    [
      number,
      plate.x,
      plate.z - plate.height / 2 - 0.09,
      v === 'bay11' ? 0.115 : 0.14,
    ],
    [v === 'bay11' ? 'III' : 'I', centers[1], 1.75, 0.28],
    [v === 'bay11' ? 'III' : 'II', centers[centers.length - 2], 1.75, 0.28],
  ];
  for (const side of [-1, 1])
    for (const [text, x, z, h] of labels) {
      const at = side < 0 && text === number ? plate.reverseX : x;
      legends.add(
        { text, fill: 0xe6ca86, align: 'center', anchor: [0.5, 0.5] },
        wallSpec(point(at, side * (half + 0.024), z), angle, side, h / 32),
      );
    }
  legends.mount();
}

function saxLettering(
  car: Container,
  key: SaxCoach,
  angle: number,
  flat: boolean,
  number?: string,
) {
  const serial = number?.match(/\d+$/)?.[0] ?? saxCoaches[key].number;
  const legends = wagonLegends(car, angle, flat, []);
  const panels = saxPanels(key, serial);
  const enamel = key === 'sax503' || key === 'sax250';
  for (const s of [-1, 1]) {
    for (const [text, x, z, h] of panels)
      legends.add(
        saxLabel(text, enamel && text === serial),
        wallSpec(point(x, s * 1.505, z), angle, s, h / 32),
      );
    const x = expressModelX(key, 9.18) + 0.05;
    for (const [text, y, z, h] of [
      ['K.Sächs.Sts.E.B.', 0, 3.64, 0.095],
      [serial, 0.72, 3.36, 0.123],
      [key === 'sax10' ? 'ABCCü' : 'ABBü', 0.72, 3.205, 0.087],
    ] as const) {
      const spec = wallSpec(point(s * x, s * y, z), angle, s, h / 32);
      legends.add(saxLabel(text), { ...spec, along: spec.along - Math.PI / 2 });
    }
  }
  legends.mount();
}
const saxLabel = (text: string, enamel = false) => ({
  text,
  fill: enamel ? 0x201e1a : 0xf2dfac,
  align: 'center' as const,
  anchor: [0.5, 0.5] as [number, number],
});

function saxPanels(key: SaxCoach, serial: string) {
  const { plate, height, classes } = saxSigns[key];

  return [
    [serial, plate, height, Math.min(0.155, 0.56 / serial.length)],
    ...classes.map(
      ([label, x]) =>
        [
          label,
          x,
          key === 'sax503' || key === 'sax250' ? 1.94 : 1.75,
          0.215,
        ] as const,
    ),
  ] as const;
}
