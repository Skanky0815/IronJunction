import { sax447Plates } from './sax447';
import { bay349Plates } from './bay349';
import { bayPlatformPlates } from './bay358';
import { bay309Plates } from './bay309';
import { baySheetPlates } from './bay-sheets';
import { bay313Plates } from './bay313';
import { bay310Plates } from './bay310';
import type { Railway } from '../shared/railways';
import { marks, type Mark } from './lettering/ownership/marks';
import { point } from './modular/assembly';
import { wagonDepthY } from './wagon-depth-layout';
import { wagonFrameCenter } from './goods-wagon-frame';
import { OMK } from './omk-geometry';
import { IIC13_SHIFT } from './iic13-spec';
import { gmlSpec, GML_VENT_X } from './gml-spec';
import { flatWagonSpec, type FlatWagonVariant } from './flat-wagon-spec';
import { SSML } from './ssml-spec';
import { PFW } from './pfw-spec';

function plate(x: number, y: number, z: number, height = 0.35) {
  return { x, y, z, height, mark: 'preussen' as Mark };
}

export function ownedPlate(
  p: GoodsPlate,
  mark: Railway = 'preussen',
): GoodsPlate {
  return {
    ...p,
    mark,
    height: mark === 'wuerttemberg' ? p.height * 0.43 : p.height,
  };
}

function labelled(
  x: number,
  y: number,
  z: number,
  shift: number,
  [district, ...lines]: string[],
  size = 0.14,
  height = 0.35,
) {
  return {
    ...plate(x - shift, y, z, height),
    reverseX: -x - shift,
    caption: { district, lines, size },
  };
}

export type WagonPlate = Omit<GoodsPlate, 'mark'> & {
  mark: Mark | null;
  ink?: number;
  emblemTint?: number;
  postalTitle?: string;
};
export function captionRows(p: WagonPlate) {
  if (p.mark === 'reichspost')
    return [
      {
        text: p.postalTitle ?? 'Kaiserliche Post',
        size: 0.16,
        z: p.z + p.height / 2 + 0.19,
        fill: 0xe9c361,
      },
    ];
  if (!p.caption) return [];
  const { district, lines, size } = p.caption;
  const rows = district && p.mark === 'preussen' ? [district, ...lines] : lines;
  return rows.map((text, i) => ({
    text,
    fill: p.ink ?? 0xe7e1d1,
    size,
    z: p.z - p.height / 2 - size * 0.34 - size * (0.5 + i * 1.25),
  }));
}

export const goodsPlates = {
  omk: labelled(
    -1.18,
    1.3,
    2.105,
    OMK.center,
    ['Cöln', '82208', 'Omk'],
    0.1,
    0.22,
  ),
  pfw: {
    ...labelled(-1.1, PFW.halfWidth, 2.29, 0, ['', '30871', 'Gnfwl'], 0.12),
    reverseX: -1.1,
  },
  g10: (cab: boolean) =>
    labelled(-2.45, 1.415, 2.35, wagonFrameCenter(cab), ['', '41 204', 'Gm']),
  gml: (cab: boolean) =>
    labelled(-GML_VENT_X, 1.425, 2.36, gmlSpec(cab).shift, [
      'Erfurt',
      cab ? '8751' : '8835',
      'Gml',
    ]),
  iic13: labelled(-3.5, 1.415, 2.51, IIC13_SHIFT, ['Breslau', '11190', 'G']),
  ommk: (s: { high: boolean; center: number }) =>
    s.high
      ? {
          ...labelled(-0.35, 1.43, 2.35, 0, ['Kattowitz', '33231', 'Otmmk[u]']),
          reverseX: -0.35,
        }
      : labelled(
          -1.38,
          1.43,
          2.55,
          s.center,
          ['Essen', '349782', 'Ommk[u]'],
          0.12,
        ),
  flat: (variant: FlatWagonVariant) => {
    const s = flatWagonSpec(variant);
    return s.rail
      ? plate(2, s.halfWidth - 0.08, 1.11, 0.18)
      : plate(1.42 - s.shift, s.halfWidth + 0.035, 1.47, 0.28);
  },
  sml: plate(0.55, 1.175, 1.085, 0.18),
  ssml: plate(2.5, SSML.halfWidth - 0.08, 1.11, 0.18),
  hrmz: plate(0.55, 1.23, 1.07, 0.2),
};

export type GoodsPlate = ReturnType<typeof plate> & {
  slope?: number;
  reverseX?: number;
  caption?: { district: string; lines: string[]; size: number };
};

export function plateAnchor(p: WagonPlate, side: number, depth = 1) {
  const x = side < 0 ? (p.reverseX ?? p.x) : p.x;
  return point(x, wagonDepthY(side * p.y, depth), p.z);
}

export function markWidth(p: WagonPlate) {
  if (!p.mark) return 0;
  return (p.height * 120) / marks[p.mark].height;
}

export function flatPlates(
  v: FlatWagonVariant,
  mark: Railway = 'preussen',
  number?: string,
): WagonPlate[] {
  if (/^bay(258|301)/.test(v)) return baySheetPlates(flatWagonSpec(v), number);
  if (/^(elgm|sax(316|322|349|416|447|484))/.test(v))
    return sax447Plates(flatWagonSpec(v), number);
  if (v.startsWith('seg')) return segPlates(v, number);
  if (v === 'bay351') return bay349Plates(number, flatWagonSpec(v).bodyShift);
  if (v === 'bay349') return bay349Plates(number);
  if (v === 'bay356')
    return bayPlatformPlates(
      number || '77 526',
      1.375,
      1.56,
      flatWagonSpec(v).bodyShift,
    );
  if (v === 'bay358')
    return bayPlatformPlates(number || 'Au 78 401', 1.266, 1.49);
  if (flatWagonSpec(v).gable) return bay309Plates(flatWagonSpec(v), number);
  if (flatWagonSpec(v).ostbahn) return bay313Plates(flatWagonSpec(v), number);
  if (flatWagonSpec(v).bavarian)
    return bay310Plates(v === 'bay310-high', number);
  if (v === 'sax15-rm12' || v === 'sax15-rm18')
    return rmPlates(number || (v === 'sax15-rm12' ? '47072' : '56298'));
  const plate = ownedPlate(goodsPlates.flat(v), mark);
  if (flatWagonSpec(v).variant !== 'sax15') return [plate];
  return saxonPlates(plate, v === 'sax15-grey');
}
function rmPlates(number: string): WagonPlate[] {
  const base = { y: 1.344, z: 1.67, ink: 0xeee9da };
  return [
    {
      ...base,
      x: -1.34,
      reverseX: 0.72,
      height: 0,
      mark: null,
      caption: {
        district: '',
        lines: ['K.Sächs.Sts.E.B.', 'Rm ' + number.replace(/^Rm\s+/, '')],
        size: 0.087,
      },
    },
    {
      ...base,
      x: 3.64,
      reverseX: -4.02,
      height: 0.19,
      mark: 'sachsen',
      emblemTint: base.ink,
      caption: { district: '', lines: ['15 000 kg'], size: 0.078 },
    },
  ];
}
function saxonPlates(plate: WagonPlate, grey: boolean): WagonPlate[] {
  const base: WagonPlate = {
    ...plate,
    x: -4.02,
    reverseX: 3.64,
    y: 1.343,
    z: 1.81,
    height: 0.21,
    mark: 'sachsen',
    caption: { district: '', lines: ['15 000 kg'], size: 0.088 },
  };
  if (!grey) return [base];
  return [
    {
      ...base,
      x: -4.008,
      reverseX: 3.628,
      z: 1.8,
      ink: 0x28251c,
      emblemTint: 0x28251c,
    },
    { ...base, y: 1.346, ink: 0xffdb63, emblemTint: 0xffdb63 },
  ];
}

function segPlates(v: FlatWagonVariant, number?: string): WagonPlate[] {
  const s = flatWagonSpec(v),
    x = (3 * s.halfDeck + 0.75) / 4;
  return [
    {
      x: -x - s.bodyShift,
      reverseX: x - s.bodyShift,
      y: 1.304,
      z: 1.827,
      height: 0,
      mark: null,
      caption: {
        district: '',
        lines: [
          'Baden',
          number?.match(/\d+$/)?.[0] || (s.cab ? '40501' : '40700'),
        ],
        size: 0.11,
      },
    },
  ];
}
