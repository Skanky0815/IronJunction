import { isCiwlStudy } from '../shared/ciwl-studies';
import { schwerinLettering } from './schwerin-lettering';
import { isDining } from '../shared/dining-coaches';
import { diningSigns } from './dining-coaches';
import { isAdditionalPrussian, studyFor } from '../shared/prussian-three-axle';
import { platformLettering } from './prussian-three-axle-drawing';
import {
  isBadExpress,
  regionalExpress as badExpress,
  badCompartments,
  type BadExpress,
} from '../shared/bad-express';
import { emblemX } from './prussian-platform-coach';
import { salonSigns } from './old-salon';
import { threeAxle, isThreeAxle, isSaloon } from '../shared/three-axle-coaches';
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
  expressPlate,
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
  if (variant === 'mffed3i')
    return schwerinLettering(object, variant, angle, sideView, vehicleNumber);
  if (isDining(variant) || isCiwlStudy(variant))
    return diningSigns(object, variant, angle, sideView, vehicleNumber);
  if (variant === 'badPw06' || variant === 'elPp04') return;
  if (isBadExpress(variant))
    return badLettering(object, variant, angle, sideView, vehicleNumber);
  if (isAdditionalPrussian(variant))
    return platformLettering(
      object,
      studyFor(variant),
      angle,
      sideView,
      vehicleNumber,
    );
  if (isThreeAxle(variant))
    return regionalLabels(object, variant, angle, sideView, vehicleNumber);
  if (isSaxCoach(variant))
    return saxLettering(object, variant, angle, sideView, vehicleNumber);
  if (isBayCoach(variant))
    return bayLettering(object, variant, angle, sideView);
  return prussianLettering(object, variant, angle, sideView, vehicleNumber);
}
function prussianLettering(
  object: Container,
  variant: ExpressVariant,
  angle: number,
  sideView: boolean,
  vehicleNumber?: string,
) {
  const plate = coachPlates.express(variant);
  const legends = wagonLegends(object, angle, sideView, plate);
  for (const side of [-1, 1])
    for (const [text, x, z, height, fill, anchor = 1] of labels(
      variant,
      vehicleNumber,
    ))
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
function labels(v: ExpressVariant, vehicleNumber?: string): Legend[] {
  const serial =
    vehicleNumber?.match(/\d+$/)?.[0] ?? EXPRESS_IDENTITIES[v].number;
  if (v === 'wl6u')
    return [
      [serial, expressPlate(v).x, 3.01, 0.15, 0xe2c77e, 0.5],
      ['Schlafwagen', -6.92, 1.74, 0.215, 0xf2ce70, 0.5],
      ['Schlafwagen', 7.03, 1.74, 0.215, 0xf2ce70, 0.5],
    ];
  const spec = EXPRESS_IDENTITIES[v],
    classBase = expressClassDigitBase();
  return [
    [serial, expressPlate(v).x, expressPlate(v).z, 0.16, 0xe2c77e, 0.5],
    [spec.leftClass, CLASS_X[0], classBase, EXPRESS_CLASS_DIGIT, 0xe1e1d4],
    [spec.rightClass, CLASS_X[1], classBase, EXPRESS_CLASS_DIGIT, 0xe1e1d4],
    [`${spec.city} ${serial}`, 0.65, 1.18, 0.08, 0xd7c18e],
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
  const enamel = hasEnamel(key);
  const plates = saxMarks(key);
  const legends = wagonLegends(car, angle, flat, plates);
  const panels = saxPanels(key, serial);
  for (const s of [-1, 1]) {
    for (const [text, x, z, h] of panels)
      legends.add(
        saxPanelLabel(key, text, serial, enamel),
        wallSpec(point(x, s * 1.505, z), angle, s, h / 32),
      );
    const x = expressModelX(key, 9.18) + 0.05;
    for (const [text, y, z, h] of [
      ['K.Sächs.Sts.E.B.', 0, 3.64, 0.095],
      [serial, 0.72, 3.36, 0.123],
      [saxCoaches[key].model.split(' · ')[0], 0.72, 3.205, 0.087],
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
          hasEnamel(key) ? 1.94 : 1.75,
          label === 'Schlafabteilung' ? 0.176 : 0.215,
        ] as const,
    ),
  ] as const;
}

function regionalLabels(
  object: Container,
  variant: keyof typeof threeAxle,
  angle: number,
  sideView: boolean,
  vehicleNumber?: string,
) {
  if (isSaloon(variant)) return salonSigns(object, variant, angle, sideView);
  const pr = variant === 'pr1184';
  const y = pr ? 1.495 : 1.555;
  const legends = wagonLegends(object, angle, sideView, regionalPlate(pr, y));
  for (const s of [-1, 1]) {
    const number =
      vehicleNumber?.match(/\d+$/)?.[0] ?? threeAxle[variant].number;
    for (const [text, x, z, h] of [
      [pr ? '2' : 'I', pr ? -3.8 : -2.6, 1.765, 0.235],
      [pr ? '3' : 'II', pr ? 3.8 : 3.64, 1.765, 0.235],
      [number, pr ? emblemX(s) : -0.52, pr ? 3.015 : 1.49, pr ? 0.086 : 0.12],
    ] as const)
      legends.add(
        {
          ...saxLabel(text),
          fill: pr && text !== number ? 0xfafafa : 0xe6ca86,
        },
        wallSpec(point(x, s * y, z), angle, s, h / 32),
      );
  }
  legends.mount();
}

function regionalPlate(pr: boolean, y: number) {
  return {
    mark: pr ? 'preussenCoach' : 'bayern',
    x: pr ? emblemX(1) : -0.52,
    reverseX: pr ? emblemX(-1) : -0.52,
    y,
    z: pr ? 1.7 : 1.815,
    height: pr ? 0.46 : 0.49,
  } as const;
}
function coachArms(key: 'sax1808' | 'sax64') {
  return saxSigns[key].classes.map(([, x]) => ({
    mark: 'sachsen' as const,
    x: key === 'sax64' ? (x < 0 ? -4.5 : 6.06) : x - Math.sign(x) * 0.37,
    y: 1.482,
    z: 1.75,
    height: 0.31,
  }));
}
function hasEnamel(key: SaxCoach) {
  return (
    key === 'sax122' ||
    key === 'sax503' ||
    key === 'sax250' ||
    key === 'sax24' ||
    key === 'sax959' ||
    key === 'sax961'
  );
}
function crownPlates(
  key: 'sax122' | 'sax503' | 'sax250' | 'sax24' | 'sax959' | 'sax961',
) {
  return saxSigns[key].classes.map(([, x]) => ({
    mark: 'saxonCrown' as const,
    x,
    y: 1.477,
    z: 1.66,
    height: 0.175,
  }));
}

function saxMarks(key: SaxCoach) {
  if (key === 'sax1047')
    return [-5.9, 6.88].map((x) => ({
      mark: 'sachsen' as const,
      x,
      y: 1.482,
      z: 1.75,
      height: 0.36,
    }));
  if (hasEnamel(key)) return crownPlates(key);
  return key === 'sax1808' || key === 'sax64' ? coachArms(key) : [];
}
function saxPanelLabel(
  key: SaxCoach,
  text: string,
  serial: string,
  enamel: boolean,
) {
  return (key === 'sax1808' || key === 'sax64' || key === 'sax1047') &&
    text !== serial
    ? { ...saxLabel(text), fill: 0xfff9ec }
    : saxLabel(text, enamel && text === serial);
}
function badLettering(
  car: Container,
  v: BadExpress,
  angle: number,
  flat: boolean,
  number?: string,
) {
  const serial = number?.match(/\d+$/)?.[0] ?? badExpress[v].number;
  const legends = wagonLegends(car, angle, flat, {
    mark: v === 'oldABC' ? 'oldenburg' : v === 'elAbb97' ? 'elsass' : 'baden',
    x: v === 'elAbb97' ? -0.38 : 0,
    y: 1.482,
    z: 1.65,
    height: 0.22,
  });
  const labels = badLabels(v, serial);
  for (const s of [-1, 1])
    for (const [text, x, z, h, fill] of labels)
      legends.add(
        { text, fill, align: 'center', anchor: [0.5, 0.5] },
        wallSpec(point(x, s * 1.482, z), angle, s, h / 32),
      );
  legends.mount();
}
function badLabels(v: BadExpress, serial: string) {
  if (v === 'oldABC')
    return [
      [serial, 0, 1.46, 0.136, 0xeee4cd],
      ...badCompartments(v).flatMap(({ x, grade }, i, b) =>
        b[i - 1]?.grade === grade
          ? []
          : [[String(grade), x, 1.84, 0.2, 0xf5ebca] as Legend],
      ),
    ] as Legend[];
  const labels: Legend[] = [
    ...(v === 'elAbb97'
      ? []
      : [['BADEN', -0.49, 1.64, 0.11, 0xe6ddbb] as Legend]),
    [serial, 0.47, 1.64, 0.12, 0xe6ddbb],
    ...badCompartments(v).flatMap(({ x, grade }, i, all): Legend[] =>
      i === 0 || i === all.length - 1 || i === (grade === 3 ? 3 : 2)
        ? [['I'.repeat(grade), x, 1.83, 0.218, 0xf5ebca]]
        : [],
    ),
  ];
  return labels;
}
