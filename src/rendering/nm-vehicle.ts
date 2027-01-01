import { bayCovered } from '../shared/bay-covered';
import { bayCoveredPlates } from './bay-covered';
import { saxNStyle, type SaxonN } from '../shared/saxon-n';
import { ESS, isEsslingen } from '../shared/esslingen';
import type { VehicleHit } from './vehicle-catalog';
import { point, project, transform } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import type { WagonPlate } from './goods-wagon-plates';
import { NM } from './nm-model';

export const isNm = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' &&
  (!!bayCovered(v.model) ||
    v.model === NM.model ||
    !!saxNStyle(v.model) ||
    isEsslingen(v));
export const nmTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, (isEsslingen(v) ? ESS.axleBase : NM.axleBase) / 2);

export function nmPlates(number?: string, model = NM.model): WagonPlate[] {
  const t = bayCovered(model);
  if (t)
    return bayCoveredPlates(
      number && /^\d{2} ?\d{3}$/.test(number) ? { ...t, number } : t,
    );
  const style = saxNStyle(model);
  if (style)
    return saxonPlates(style, number?.match(/^\d+ P$/) ? number : style.number);
  number ??= '18713';
  const serial = number.replace(/^Nm\s*/, '') || '18713';
  return [
    {
      x: -2.12,
      reverseX: 1.88,
      y: 1.4,
      z: 2.56,
      height: 0,
      mark: null,
      ink: 0x303a36,
      caption: {
        district: '',
        lines: ['Berlin', serial + '  P', 'Nm'],
        size: 0.18,
      },
    },
    weightPlate,
  ];
}

const weightPlate: WagonPlate = {
  x: 1.87,
  reverseX: -2.12,
  y: 1.4,
  z: 2.47,
  height: 0,
  mark: null,
  ink: 0x283934,
  caption: {
    district: '',
    lines: ['Ladegewicht', '15 000 kg'],
    size: 0.13,
  },
};

export function nmBounds(
  v: Pick<Vehicle, 'length'> & { model?: string },
  angle: number,
) {
  const t = bayCovered(v.model);
  const corners = t
    ? [
        [-4.8, 4.8, 1.065, 1.04],
        [-2.25, 2.25, 0.82, 0],
        [-4.16, 4.16, 1.55, 0.74],
        [-4.16, t.cab ? 3.1 : 4.16, 1.55, 3.55],
        ...(t.cab ? [[3, 4.25, 0.76, 4.36]] : [[-3.2, 3.2, 0.2, 3.72]]),
      ]
    : nmCorners(v);
  return projectBounds(corners, angle);
}
function nmCorners(v: Pick<Vehicle, 'length'>) {
  return [
    [-v.length / 2, v.length / 2, 1.065, 1.04],
    [-2.25, 2.25, 0.82, 0],
    [-3.75, 3.75, 1.55, 0.8],
    [-3.8, 3.1, 1.55, 3.42],
    [2.58, 3.84, 0.79, 4.35],
  ];
}
function projectBounds(corners: number[][], angle: number) {
  const points = corners.flatMap(([low, high, y, z]) => {
    const p = project(point(0, 0, z + RAIL_LEVEL));
    const offset = transform(point(p.x, p.y), point(), -angle);
    return [
      point(offset.x + low, offset.y - y),
      point(offset.x + high, offset.y + y),
    ];
  });
  return {
    rotation: angle,
    left: Math.min(...points.map((p) => p.x)),
    right: Math.max(...points.map((p) => p.x)),
    top: Math.min(...points.map((p) => p.y)),
    bottom: Math.max(...points.map((p) => p.y)),
  };
}

export const containsNm: VehicleHit = (v, pose, p, padding) => {
  const local = transform(
    point(p.x - pose.x, p.y - pose.y),
    point(),
    -pose.angle,
  );
  const b = nmBounds(v, pose.angle);
  return (
    local.x >= b.left - padding &&
    local.x <= b.right + padding &&
    local.y >= b.top - padding &&
    local.y <= b.bottom + padding
  );
};

function saxonPlates(style: SaxonN, number: string): WagonPlate[] {
  const early = style.photoYear === 1920;
  const ink = 0x252928;
  const plate: WagonPlate = {
    x: -2.09,
    reverseX: 1.84,
    y: 1.403,
    z: early ? 2.77 : 2.68,
    height: early ? 0.25 : 0,
    mark: early ? 'sachsen' : null,
    emblemTint: ink,
    ink,
    caption: {
      district: '',
      lines: [style.inscription, number, 'N'],
      size: 0.154,
    },
  };
  if (early) return [plate, weightPlate];
  return [
    plate,
    { ...weightPlate, z: 2.3 },
    {
      ...weightPlate,
      z: 2.94,
      ink,
      caption: { district: '', lines: ['HAFLAG'], size: 0.257 },
    },
  ];
}
