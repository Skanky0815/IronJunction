import { S5EL } from './s5el-geometry';
import { t3Entries } from './t3-regional';
import { G9, G71, G72, G73, G82, G83 } from './g9-geometry';
import { G80, g80ServicePoints } from './g80-geometry';
import { DII, diiServicePoints } from './dii-geometry';
import { xviiihServicePoints, XVIIIH } from './xviiih-geometry';
import { bay55ServicePoints, BAY55 } from './bay55-geometry';
import { g34hServicePoints, G34H } from './g34h-geometry';
import { p35nServicePoints, P35N } from './p35n-geometry';
import { p42Models, p42Entries, oldenburgCoal } from './p42-family';
import { t13Entries, t13Coal } from './t13-layout';
import { t12Entries, t9Entries } from './t11-geometry';
import { p8Entries } from './p8-geometry';
import { earlyEntries, g12Entries } from './g12-family';
import { VIB, vibServicePoints } from './vib-geometry';
import { WT5, wt5ServicePoints } from './wt5-geometry';
import { VIC, vicServicePoints } from './vic-geometry';
import { GT44, gt44ServicePoints } from './gt44-geometry';
import { ITV, itvServicePoints } from './itv-geometry';
import { r33ServicePoints } from './r33-geometry';
import { dxiServicePoints } from './dxi-geometry';
import { ptlEntries, ptlServicePoints } from './ptl-geometry';
import { s36ServicePoints } from './s36-geometry';
import { t18Entries, t18ServicePoints } from './t18-geometry';
import {
  s1ServicePoints,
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
import { s3ServicePoints } from './s3-geometry';
import { g10lServicePoints } from './g10l-geometry';
import { earlyServicePoints, g12ServicePoints } from './g12-geometry';
import { t161Entries, t161ServicePoints } from './t161-geometry';
import { p8ServicePoints } from './p8-geometry';
import { s9ServicePoints } from './s9-geometry';
import { g3ServicePoints } from './g3-geometry';
import { g81ServicePoints } from './g81-geometry';
import { t11ServicePoints } from './t11-geometry';
import { t3ServicePoints } from './t3-geometry';
import { serviceAnchors } from './vehicle-service-anchors';
import type { ServiceAnchor } from './vehicle-service-anchors';
import type { VehiclePartId } from './vehicle-parts';
type Pose = { x: number; y: number; angle: number };
const COAL_ANCHORS: Readonly<Record<string, readonly ServiceAnchor[]>> = {
  ...t3Entries(() => t3ServicePoints('coal')),
  [VIB.model]: vibServicePoints('coal'),
  [WT5.model]: wt5ServicePoints('coal'),
  [VIC.model]: vicServicePoints('coal'),
  [GT44.model]: gt44ServicePoints('coal'),
  [ITV.model]: itvServicePoints('coal'),
  [DII.model]: diiServicePoints('coal'),
  'Bayerische R 3/3': r33ServicePoints('coal'),
  'Bayerische D XI': dxiServicePoints('coal'),
  ...ptlEntries(ptlServicePoints('coal')),
  ...t18Entries(t18ServicePoints('coal')),
  ...t161Entries(t161ServicePoints('coal')),
  'Preußische T 11': t11ServicePoints('coal'),
  'Preußische T 20': t11ServicePoints('coal', 't20'),
  'Preußische T 16': t11ServicePoints('coal', 't16'),
  'Elsaß-Lothringische T 16': t11ServicePoints('coal', 't16'),
  'Preußische T 15': t11ServicePoints('coal', 't15'),
  'Preußische T 14.1': t11ServicePoints('coal', 't141'),
  'Preußische T 14': t11ServicePoints('coal', 't14'),
  'Elsaß-Lothringische T 14': t11ServicePoints('coal', 't14'),
  'Preußische T 10': t11ServicePoints('coal', 't10'),
  'Preußische T 8': t11ServicePoints('coal', 't8'),
  'Preußische T 1': t11ServicePoints('coal', 't1'),
  'Preußische T 2': t11ServicePoints('coal', 't2'),
  'Preußische T 4.2': t11ServicePoints('coal', 't42'),
  'Mecklenburgische T 4': t11ServicePoints('coal', 't4m'),
  'Sächsische IV T': t11ServicePoints('coal', 'sivt'),
  'Sächsische V T': t11ServicePoints('coal', 'svt'),
  'Sächsische XI HT': t11ServicePoints('coal', 'xiht'),
  'Preußische T 4.3': t11ServicePoints('coal', 't43'),
  'Preußische T 4.1': t11ServicePoints('coal', 't41'),
  'Preußische T 0': t11ServicePoints('coal', 't0'),
  'Preußische T 7': t11ServicePoints('coal', 't7'),
  'Preußische T 6': t11ServicePoints('coal', 't6'),
  'Preußische T 5.2': t11ServicePoints('coal', 't52'),
  'Oldenburgische T 5.1': t11ServicePoints('coal', 't51'),
  'Preußische T 5.1': t11ServicePoints('coal', 't51'),
  'Preußische T 9.1': t11ServicePoints('coal', 't91'),
  'Preußische T 9.2': t11ServicePoints('coal', 't92'),
  ...t13Entries([
    {
      id: 'coal-box',
      part: 'body' as const,
      evidence: 'provisional' as const,
      position: t13Coal,
    },
  ]),
  ...t9Entries(t11ServicePoints('coal', 't93')),

  ...t12Entries(t11ServicePoints('coal', 't12')),
  [G72.model]: g80ServicePoints(
    'coal',
    G72.tenderDrop,
    (G72.tank.front + G72.tank.divider) / 2 - G80.coal.x,
  ),
  [G73.model]: g80ServicePoints(
    'coal',
    G73.tenderDrop,
    (G73.tank.front + G73.tank.divider) / 2 - G80.coal.x,
  ),
  [G71.model]: g80ServicePoints('coal', G71.tenderDrop),
  [G9.model]: g80ServicePoints('coal'),
  [G80.model]: g80ServicePoints('coal'),
  [G82.model]: g81ServicePoints('coal'),
  [G83.model]: g81ServicePoints('coal', G83.tenderLift),
  'Preußische G 8.1': g81ServicePoints('coal'),
  'Elsaß-Lothringische G 8.1': g81ServicePoints('coal'),
  'Mecklenburgische G 8.1': g81ServicePoints('coal'),
  ...p8Entries(p8ServicePoints('coal')),
  [XVIIIH.model]: xviiihServicePoints('coal'),
  [BAY55.model]: bay55ServicePoints('coal'),
  [G34H.model]: g34hServicePoints('coal'),
  [P35N.model]: p35nServicePoints('coal'),
  'Bayerische S 3/6': s36ServicePoints('coal'),
  'Preußische S 9': s9ServicePoints('coal'),
  'Preußische P 3.1': s1ServicePoints('coal'),
  'Mecklenburgische P 3.1': s1ServicePoints('coal'),
  'Preußische G 1': s1ServicePoints('coal', G1),
  'Preußische G 2': s1ServicePoints('coal', G2),
  'Preußische G 4.1': s1ServicePoints('coal', G41),
  'Preußische G 4.2': s1ServicePoints('coal', G42),
  'Preußische G 4.3': s1ServicePoints('coal', G43),
  'Preußische G 5.1': s1ServicePoints('coal', G51),
  'Preußische G 5.4': s1ServicePoints('coal', G54),
  'Preußische P 1': s1ServicePoints('coal', P1),
  'Preußische P 2': s1ServicePoints('coal', P2),
  'Mecklenburgische P 2': s1ServicePoints('coal', P2M),
  'Preußische P 3.2': s1ServicePoints('coal', P32),
  'Preußische S 1': s1ServicePoints('coal'),
  'Preußische S 3': s3ServicePoints('coal'),
  'Elsaß-Lothringische S 3': s3ServicePoints('coal'),
  'Elsaß-Lothringische S 4': s3ServicePoints('coal'),
  'Preußische S 4': s3ServicePoints('coal', 's4'),
  ...p42Entries(s3ServicePoints('coal', 'p42')),
  [p42Models.p42o]: s3ServicePoints('coal', 'p42').map((a) => ({
    ...a,
    position: { ...a.position, z: oldenburgCoal.z },
  })),
  'Sächsische VIII V1': s3ServicePoints('coal', 'viiiv1'),
  'Preußische S 2': s3ServicePoints('coal', 's2'),
  'Preußische S 7': s3ServicePoints('coal', 's7'),
  'Preußische P 7': s3ServicePoints('coal', 'p7'),
  'Preußische P 10': s3ServicePoints('coal', 'p10'),
  'Preußische P 6': s3ServicePoints('coal', 'p6'),
  'Sächsische XII H2': s3ServicePoints('coal', 'xiih2'),
  'Preußische P 4.1': s3ServicePoints('coal', 'p41'),
  'Oldenburgische P 4.1': s3ServicePoints('coal', 'p41o'),
  'Oldenburgische S 5.2': s3ServicePoints('coal', 's52o'),
  'Oldenburgische S 3': s3ServicePoints('coal', 's3o'),
  'Preußische S 5.2': s3ServicePoints('coal', 's52'),
  'Preußische S 6': s3ServicePoints('coal', 's6'),
  'Preußische S 10': s3ServicePoints('coal', 's10'),
  'Preußische S 10.2': s3ServicePoints('coal', 's102'),
  'Preußische S 10.1': s3ServicePoints('coal', 's101'),
  'Elsaß-Lothringische S 10.1': s3ServicePoints('coal', 's101'),
  'Elsaß-Lothringische S 10.1 von Borries': s3ServicePoints('coal', 's101'),
  'Elsaß-Lothringische S 5': s3ServicePoints('coal', 's51', S5EL),
  'Preußische S 5.1': s3ServicePoints('coal', 's51'),
  'Preußische G 10': g10lServicePoints('coal'),
  'Elsaß-Lothringische G 10': g10lServicePoints('coal'),
  ...earlyEntries((k) => earlyServicePoints('coal', k)),
  ...g12Entries((r) => g12ServicePoints('coal', r)),
  'Preußische G 3': g3ServicePoints('coal'),
  'Elsaß-Lothringische G 3': g3ServicePoints('coal'),
  'Mecklenburgische G 3': g3ServicePoints('coal'),
};
export function coalFillingAnchors(
  model: string,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return serviceAnchors(COAL_ANCHORS[model] ?? [], model, pose, parts);
}

export function nearestCoalAnchor(
  model: string,
  pose: Pose,
  target: { x: number; y: number },
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return (
    coalFillingAnchors(model, pose, parts).sort(
      (a, b) =>
        Math.hypot(a.position.x - target.x, a.position.y - target.y) -
        Math.hypot(b.position.x - target.x, b.position.y - target.y),
    )[0] ?? null
  );
}
