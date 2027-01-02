import { S5EL } from './s5el-geometry';
import { t3Entries } from './t3-regional';
import { G9, G71, G72, G73, G82, G83 } from './g9-geometry';
import { G80, g80ServicePoints } from './g80-geometry';
import { DII, diiServicePoints } from './dii-geometry';
import { xviiihServicePoints, XVIIIH } from './xviiih-geometry';
import { bay55ServicePoints, BAY55 } from './bay55-geometry';
import { g34hServicePoints, G34H } from './g34h-geometry';
import { p35nServicePoints, P35N } from './p35n-geometry';
import { p42Entries } from './p42-family';
import { t13Entries } from './t13-layout';
import { t12Entries, t9Entries } from './t11-geometry';
import { p8Entries } from './p8-geometry';
import { earlyEntries, earlyTypes, g12Entries } from './g12-family';
import { VIB, vibServicePoints } from './vib-geometry';
import { WT5, wt5ServicePoints } from './wt5-geometry';
import { VIC, vicServicePoints } from './vic-geometry';
import { GT44, gt44ServicePoints } from './gt44-geometry';
import { ITV, itvServicePoints } from './itv-geometry';
import { r33ServicePoints } from './r33-geometry';
import { dxiServicePoints } from './dxi-geometry';
import { ptlEntries, ptlServicePoints } from './ptl-geometry';
import { s36ServicePoints, S36 } from './s36-geometry';
import { t18Entries, t18ServicePoints } from './t18-geometry';
import {
  s1ServicePoints,
  S1,
  G1,
  G2,
  G41,
  G42,
  G43,
  G51,
  G54,
  P1,
  P2,
  P2M,
  P32,
} from './s1-geometry';
import {
  s3ServicePoints,
  S3,
  S4,
  S51,
  P42,
  VIIIV1,
  S2,
  S7,
  P7,
  P10,
  P6,
  XIIH2,
  P41,
  P41O,
  S52O,
  S3O,
  S52,
  S6,
  S10,
  S102,
  S101,
} from './s3-geometry';
import { g10lServicePoints, G10L } from './g10l-geometry';
import {
  earlyServicePoints,
  g12ServicePoints,
  g12Length,
} from './g12-geometry';
import { t161Entries, t161ServicePoints } from './t161-geometry';
import { p8ServicePoints, P8_LENGTH } from './p8-geometry';
import { s9ServicePoints, S9_LENGTH } from './s9-geometry';
import { g3ServicePoints, G3_LENGTH } from './g3-geometry';
import { g81ServicePoints } from './g81-geometry';
import { t11ServicePoints } from './t11-geometry';
import { t3ServicePoints } from './t3-geometry';
import { vehicleParts } from './vehicle-parts';
import type { VehiclePartId } from './vehicle-parts';
import type { Point } from './types';
export type ServicePoint = Point & { z: number };
export type ServiceAnchor = {
  id: string;
  part?: VehiclePartId;
  position: ServicePoint;
  evidence: 'provisional' | 'verified';
};
const WATER_ANCHORS: Readonly<Record<string, readonly ServiceAnchor[]>> = {
  [VIB.model]: vibServicePoints('water'),
  [WT5.model]: wt5ServicePoints('water'),
  [VIC.model]: vicServicePoints('water'),
  [GT44.model]: gt44ServicePoints('water'),
  [ITV.model]: itvServicePoints('water'),
  [DII.model]: diiServicePoints('water'),
  'Bayerische R 3/3': r33ServicePoints('water'),
  'Bayerische D XI': dxiServicePoints('water'),
  ...ptlEntries(ptlServicePoints('water')),
  ...t18Entries(t18ServicePoints('water')),
  ...t161Entries(t161ServicePoints('water')),
  'Preußische T 11': t11ServicePoints('water'),
  'Preußische T 20': t11ServicePoints('water', 't20'),
  'Preußische T 16': t11ServicePoints('water', 't16'),
  'Elsaß-Lothringische T 16': t11ServicePoints('water', 't16'),
  'Preußische T 15': t11ServicePoints('water', 't15'),
  'Preußische T 14.1': t11ServicePoints('water', 't141'),
  'Preußische T 14': t11ServicePoints('water', 't14'),
  'Elsaß-Lothringische T 14': t11ServicePoints('water', 't14'),
  'Preußische T 10': t11ServicePoints('water', 't10'),
  'Preußische T 8': t11ServicePoints('water', 't8'),
  'Preußische T 1': t11ServicePoints('water', 't1'),
  'Preußische T 2': t11ServicePoints('water', 't2'),
  'Preußische T 4.2': t11ServicePoints('water', 't42'),
  'Mecklenburgische T 4': t11ServicePoints('water', 't4m'),
  'Sächsische IV T': t11ServicePoints('water', 'sivt'),
  'Sächsische V T': t11ServicePoints('water', 'svt'),
  'Sächsische XI HT': t11ServicePoints('water', 'xiht'),
  'Preußische T 4.3': t11ServicePoints('water', 't43'),
  'Preußische T 4.1': t11ServicePoints('water', 't41'),
  'Preußische T 0': t11ServicePoints('water', 't0'),
  'Preußische T 7': t11ServicePoints('water', 't7'),
  'Preußische T 6': t11ServicePoints('water', 't6'),
  'Preußische T 5.2': t11ServicePoints('water', 't52'),
  'Oldenburgische T 5.1': t11ServicePoints('water', 't51'),
  'Preußische T 5.1': t11ServicePoints('water', 't51'),
  'Preußische T 9.1': t11ServicePoints('water', 't91'),
  'Preußische T 9.2': t11ServicePoints('water', 't92'),
  ...t13Entries(t11ServicePoints('water', 't93')),
  ...t9Entries(t11ServicePoints('water', 't93')),

  ...t12Entries(t11ServicePoints('water', 't12')),
  [G72.model]: g80ServicePoints('water', -G72.waterLift, G72.waterShift),
  [G73.model]: g80ServicePoints('water', -G73.waterLift, G73.waterShift),
  [G71.model]: g80ServicePoints('water'),
  [G9.model]: g80ServicePoints('water'),
  [G80.model]: g80ServicePoints('water'),
  [G82.model]: g81ServicePoints('water'),
  [G83.model]: g81ServicePoints('water', G83.tenderLift),
  'Preußische G 8.1': g81ServicePoints('water'),
  'Elsaß-Lothringische G 8.1': g81ServicePoints('water'),
  'Mecklenburgische G 8.1': g81ServicePoints('water'),
  ...p8Entries(p8ServicePoints('water')),
  [XVIIIH.model]: xviiihServicePoints('water'),
  [BAY55.model]: bay55ServicePoints('water'),
  [G34H.model]: g34hServicePoints('water'),
  [P35N.model]: p35nServicePoints('water'),
  'Bayerische S 3/6': s36ServicePoints('water'),
  'Preußische S 9': s9ServicePoints('water'),
  'Preußische P 3.1': s1ServicePoints('water'),
  'Mecklenburgische P 3.1': s1ServicePoints('water'),
  'Preußische G 1': s1ServicePoints('water', G1),
  'Preußische G 2': s1ServicePoints('water', G2),
  'Preußische G 4.1': s1ServicePoints('water', G41),
  'Preußische G 4.2': s1ServicePoints('water', G42),
  'Preußische G 4.3': s1ServicePoints('water', G43),
  'Preußische G 5.1': s1ServicePoints('water', G51),
  'Preußische G 5.4': s1ServicePoints('water', G54),
  'Preußische P 1': s1ServicePoints('water', P1),
  'Preußische P 2': s1ServicePoints('water', P2),
  'Mecklenburgische P 2': s1ServicePoints('water', P2M),
  'Preußische P 3.2': s1ServicePoints('water', P32),
  'Preußische S 1': s1ServicePoints('water'),
  'Preußische S 3': s3ServicePoints('water'),
  'Elsaß-Lothringische S 3': s3ServicePoints('water'),
  'Elsaß-Lothringische S 4': s3ServicePoints('water'),
  'Preußische S 4': s3ServicePoints('water', 's4'),
  ...p42Entries(s3ServicePoints('water', 'p42')),
  'Sächsische VIII V1': s3ServicePoints('water', 'viiiv1'),
  'Preußische S 2': s3ServicePoints('water', 's2'),
  'Preußische S 7': s3ServicePoints('water', 's7'),
  'Preußische P 7': s3ServicePoints('water', 'p7'),
  'Preußische P 10': s3ServicePoints('water', 'p10'),
  'Preußische P 6': s3ServicePoints('water', 'p6'),
  'Sächsische XII H2': s3ServicePoints('water', 'xiih2'),
  'Preußische P 4.1': s3ServicePoints('water', 'p41'),
  'Oldenburgische P 4.1': s3ServicePoints('water', 'p41o'),
  'Oldenburgische S 5.2': s3ServicePoints('water', 's52o'),
  'Oldenburgische S 3': s3ServicePoints('water', 's3o'),
  'Preußische S 5.2': s3ServicePoints('water', 's52'),
  'Preußische S 6': s3ServicePoints('water', 's6'),
  'Preußische S 10': s3ServicePoints('water', 's10'),
  'Preußische S 10.2': s3ServicePoints('water', 's102'),
  'Preußische S 10.1': s3ServicePoints('water', 's101'),
  'Elsaß-Lothringische S 10.1': s3ServicePoints('water', 's101'),
  'Elsaß-Lothringische S 10.1 von Borries': s3ServicePoints('water', 's101'),
  'Elsaß-Lothringische S 5': s3ServicePoints('water', 's51', S5EL),
  'Preußische S 5.1': s3ServicePoints('water', 's51'),
  'Preußische G 10': g10lServicePoints('water'),
  'Elsaß-Lothringische G 10': g10lServicePoints('water'),
  ...earlyEntries((k) => earlyServicePoints('water', k)),
  ...g12Entries((r) => g12ServicePoints('water', r)),
  'Preußische G 3': g3ServicePoints('water'),
  'Elsaß-Lothringische G 3': g3ServicePoints('water'),
  'Mecklenburgische G 3': g3ServicePoints('water'),
  ...t3Entries(() => t3ServicePoints('water')),
};

const MODEL_LENGTHS: Readonly<Record<string, number>> = {
  [G71.model]: G71.length,
  [G72.model]: G72.length,
  [G73.model]: G73.length,
  [G82.model]: G82.length,
  [G83.model]: G83.length,
  [G9.model]: G9.length,
  [G80.model]: G80.length,
  'Preußische G 8.1': 18.29,
  'Elsaß-Lothringische G 8.1': 18.29,
  'Mecklenburgische G 8.1': 18.29,
  ...p8Entries(P8_LENGTH),
  [XVIIIH.model]: XVIIIH.half * 2,
  [BAY55.model]: BAY55.half * 2,
  [G34H.model]: G34H.half * 2,
  [P35N.model]: P35N.half * 2,
  'Bayerische S 3/6': S36.half * 2,
  'Preußische S 9': S9_LENGTH,
  'Preußische P 3.1': S1.length,
  'Mecklenburgische P 3.1': S1.length,
  'Preußische G 1': G1.length,
  'Preußische G 2': G2.length,
  'Preußische G 4.1': G41.length,
  'Preußische G 4.2': G42.length,
  'Preußische G 4.3': G43.length,
  'Preußische G 5.1': G51.length,
  'Preußische G 5.4': G54.length,
  'Preußische P 1': P1.length,
  'Preußische P 2': P2.length,
  'Mecklenburgische P 2': P2M.length,
  'Preußische P 3.2': P32.length,
  'Preußische S 1': S1.length,
  'Preußische S 3': S3.length,
  'Elsaß-Lothringische S 3': S3.length,
  'Elsaß-Lothringische S 4': S3.length,
  'Preußische S 4': S4.half * 2,
  ...p42Entries(P42.half * 2),
  'Sächsische VIII V1': VIIIV1.half * 2,
  'Preußische S 2': S2.half * 2,
  'Preußische S 7': S7.half * 2,
  'Preußische P 7': P7.half * 2,
  'Preußische P 10': P10.half * 2,
  'Preußische P 6': P6.half * 2,
  'Sächsische XII H2': XIIH2.half * 2,
  'Preußische P 4.1': P41.half * 2,
  'Oldenburgische P 4.1': P41O.half * 2,
  'Oldenburgische S 5.2': S52O.half * 2,
  'Oldenburgische S 3': S3O.half * 2,
  'Preußische S 5.2': S52.half * 2,
  'Preußische S 6': S6.half * 2,
  'Preußische S 10': S10.half * 2,
  'Preußische S 10.2': S102.half * 2,
  'Preußische S 10.1': S101.half * 2,
  'Elsaß-Lothringische S 10.1': S101.half * 2,
  'Elsaß-Lothringische S 10.1 von Borries': S101.half * 2,
  'Elsaß-Lothringische S 5': S5EL.half * 2,
  'Preußische S 5.1': S51.half * 2,
  'Preußische G 10': G10L.length,
  'Elsaß-Lothringische G 10': G10L.length,
  ...earlyEntries((k) => earlyTypes[k].length),
  ...g12Entries(g12Length),
  'Preußische G 3': G3_LENGTH,
  'Elsaß-Lothringische G 3': G3_LENGTH,
  'Mecklenburgische G 3': G3_LENGTH,
};

type Pose = Point & { angle: number };
function anchorPose(
  model: string,
  anchor: ServiceAnchor,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  const id = anchor.part ?? 'body';
  if (parts?.[id]) return parts[id]!;
  const part = vehicleParts(model, MODEL_LENGTHS[model] ?? 0).find(
    (p) => p.id === id,
  );
  const offset = part?.center ?? 0;
  return {
    x: pose.x + Math.cos(pose.angle) * offset,
    y: pose.y + Math.sin(pose.angle) * offset,
    angle: pose.angle,
  };
}
export function waterFillingAnchors(
  model: string,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return serviceAnchors(WATER_ANCHORS[model] ?? [], model, pose, parts);
}
export function serviceAnchors(
  anchors: readonly ServiceAnchor[],
  model: string,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return anchors.map((anchor) => {
    const p = anchorPose(model, anchor, pose, parts);
    return {
      ...anchor,
      position: {
        x:
          p.x +
          anchor.position.x * Math.cos(p.angle) -
          anchor.position.y * Math.sin(p.angle),
        y:
          p.y +
          anchor.position.x * Math.sin(p.angle) +
          anchor.position.y * Math.cos(p.angle),
        z: anchor.position.z,
      },
    };
  });
}
export function nearestWaterAnchor(
  model: string,
  pose: Pose,
  crane: Point,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return (
    waterFillingAnchors(model, pose, parts).sort(
      (a, b) =>
        Math.hypot(a.position.x - crane.x, a.position.y - crane.y) -
        Math.hypot(b.position.x - crane.x, b.position.y - crane.y),
    )[0] ?? null
  );
}
