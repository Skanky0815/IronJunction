import { S5EL } from './s5el-geometry';
import { t3Entries } from './t3-regional';
import { G9, G71, G72, G73, G82, G83 } from './g9-geometry';
import { G80 } from './g80-geometry';
import { DII, diiServicePoints } from './dii-geometry';
import { xviiihServicePoints, XVIIIH } from './xviiih-geometry';
import { bay55ServicePoints, BAY55 } from './bay55-geometry';
import { g34hServicePoints, G34H } from './g34h-geometry';
import { p35nServicePoints, P35N } from './p35n-geometry';
import { p42Entries } from './p42-family';
import { t13Entries, t13Sand } from './t13-layout';
import { t12Entries, t9Entries } from './t11-geometry';
import { citySand, t0Sand } from './t11-geometry';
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
  s1ServicePoints,
} from './s1-geometry';
import { s3ServicePoints } from './s3-geometry';
import { g10lServicePoints } from './g10l-geometry';
import { earlyServicePoints, g12ServicePoints } from './g12-geometry';
import { t161Entries, t161ServicePoints } from './t161-geometry';
import { T3_GEOMETRY, T3_SAND_INLET } from './t3-geometry';
import { T11_SAND_INLET } from './t11-geometry';
import { G81_ENGINE_CENTER, G81_SAND_BOXES, g81SandFill } from './g81-geometry';
import { P8_ART_CENTER, P8_ENGINE_CENTER, P8_SAND_INLET } from './p8-geometry';
import { s9ServicePoints } from './s9-geometry';
import { g3ServicePoints } from './g3-geometry';
import { serviceAnchors, type ServiceAnchor } from './vehicle-service-anchors';
import type { VehiclePartId } from './vehicle-parts';
import type { Point } from './types';

const anchor = (
  id: string,
  part: VehiclePartId,
  position: ServiceAnchor['position'],
): ServiceAnchor => ({ id, part, position, evidence: 'provisional' });
const SAND_ANCHORS: Readonly<Record<string, readonly ServiceAnchor[]>> = {
  ...t3Entries<ServiceAnchor[]>(() => [
    anchor('sand:fill', 'body', {
      ...T3_SAND_INLET,
      x: T3_SAND_INLET.x + T3_GEOMETRY.center,
    }),
  ]),
  [VIB.model]: vibServicePoints('sand'),
  [WT5.model]: wt5ServicePoints('sand'),
  [VIC.model]: vicServicePoints('sand'),
  [GT44.model]: gt44ServicePoints('sand'),
  [ITV.model]: itvServicePoints('sand'),
  [DII.model]: diiServicePoints('sand'),
  'Bayerische R 3/3': r33ServicePoints('sand'),
  'Bayerische D XI': dxiServicePoints('sand'),
  ...ptlEntries(ptlServicePoints('sand')),
  ...t18Entries(t18ServicePoints('sand')),
  ...t161Entries(t161ServicePoints('sand')),
  'Preußische T 1': [anchor('sand:center', 'body', citySand.t1)],
  'Preußische T 2': [anchor('sand:center', 'body', citySand.t2)],
  'Preußische T 4.2': [anchor('sand:center', 'body', citySand.t42)],
  'Mecklenburgische T 4': [anchor('sand:fill', 'body', citySand.t4m)],
  'Sächsische IV T': [anchor('sand:center', 'body', citySand.sivt)],
  'Sächsische V T': [anchor('sand:center', 'body', citySand.svt)],
  'Sächsische XI HT': [anchor('sand:center', 'body', citySand.xiht)],
  'Preußische T 4.3': [anchor('sand:center', 'body', citySand.t43)],
  'Preußische T 4.1': [anchor('sand:center', 'body', citySand.t41)],
  'Preußische T 0': [-1, 1].map((s) => anchor('sand:' + s, 'body', t0Sand(s))),
  'Preußische T 11': [anchor('sand:fill', 'body', T11_SAND_INLET)],
  'Preußische T 20': [anchor('sand:fill', 'body', citySand.t20)],
  'Preußische T 16': [anchor('sand:fill', 'body', citySand.t16)],
  'Elsaß-Lothringische T 16': [anchor('sand:fill', 'body', citySand.t16)],
  'Preußische T 15': [anchor('sand:fill', 'body', citySand.t15)],
  'Preußische T 14.1': [anchor('sand:fill', 'body', citySand.t141)],
  'Preußische T 14': [anchor('sand:fill', 'body', citySand.t14)],
  'Elsaß-Lothringische T 14': [anchor('sand:fill', 'body', citySand.t14)],
  'Preußische T 10': [anchor('sand:fill', 'body', citySand.t10)],
  'Preußische T 8': [anchor('sand:fill', 'body', citySand.t8)],
  'Preußische T 7': [anchor('sand:fill', 'body', citySand.t7)],
  'Preußische T 6': [anchor('sand:fill', 'body', citySand.t6)],
  'Preußische T 5.2': [anchor('sand:fill', 'body', citySand.t52)],
  'Oldenburgische T 5.1': [anchor('sand:fill', 'body', citySand.t51)],
  'Preußische T 5.1': [anchor('sand:fill', 'body', citySand.t51)],
  'Preußische T 9.1': [anchor('sand:fill', 'body', citySand.t91)],
  'Preußische T 9.2': [anchor('sand:fill', 'body', citySand.t92)],
  ...t13Entries([anchor('sand:fill', 'body', t13Sand)]),
  ...t9Entries([anchor('sand:fill', 'body', citySand.t93)]),

  ...t12Entries([anchor('sand:fill', 'body', citySand.t12)]),
  [G71.model]: [
    anchor('sand:front', 'engine', {
      y: 0,
      z: g81SandFill(1).z - 0.59,
      x: g81SandFill(1).x + 1.42 + G80.shift - G71.shift - G80.tenderLength / 2,
    }),
  ],
  [G72.model]: [
    anchor('sand:front', 'engine', {
      y: 0,
      z: g81SandFill(1).z - 0.59,
      x: g81SandFill(1).x + 1.42 + G80.shift - G72.shift - G80.tenderLength / 2,
    }),
  ],
  [G82.model]: G82.sand.map((x, i) =>
    anchor(i ? 'sand:front' : 'sand:rear', 'engine', {
      x: x - G82.endShift - G82.tenderLength / 2,
      y: 0,
      z: g81SandFill(i).z + G82.sandLift,
    }),
  ),
  [G83.model]: G83.sand.map((x, i) =>
    anchor(i ? 'sand:front' : 'sand:rear', 'engine', {
      x: x - G83.endShift - G83.tenderLength / 2,
      y: 0,
      z: g81SandFill(i).z + G83.sandLift,
    }),
  ),
  [G73.model]: [
    anchor('sand:front', 'engine', {
      y: 0,
      z: g81SandFill(1).z - 0.16 - G73.bodyDrop,
      x: G73.sand + G80.shift - G73.shift - G80.tenderLength / 2,
    }),
  ],
  [G9.model]: [
    anchor('sand:front', 'engine', {
      y: 0,
      z: 3.605,
      x: 3 + G80.shift - G9.shift - G80.tenderLength / 2,
    }),
  ],
  [G80.model]: [
    anchor('sand:front', 'engine', {
      ...g81SandFill(1),
      x: g81SandFill(1).x + G80.shift - G80.tenderLength / 2,
    }),
  ],
  'Preußische G 8.1': G81_SAND_BOXES.map((_, i) =>
    anchor(`sand:${i === 0 ? 'rear' : 'front'}`, 'engine', {
      ...g81SandFill(i),
      x: g81SandFill(i).x - G81_ENGINE_CENTER,
    }),
  ),
  'Elsaß-Lothringische G 8.1': G81_SAND_BOXES.map((_, i) =>
    anchor(`sand:${i === 0 ? 'rear' : 'front'}`, 'engine', {
      ...g81SandFill(i),
      x: g81SandFill(i).x - G81_ENGINE_CENTER,
    }),
  ),
  'Mecklenburgische G 8.1': G81_SAND_BOXES.map((_, i) =>
    anchor(`sand:${i === 0 ? 'rear' : 'front'}`, 'engine', {
      ...g81SandFill(i),
      x: g81SandFill(i).x - G81_ENGINE_CENTER,
    }),
  ),
  [XVIIIH.model]: xviiihServicePoints('sand'),
  [BAY55.model]: bay55ServicePoints('sand'),
  [G34H.model]: g34hServicePoints('sand'),
  [P35N.model]: p35nServicePoints('sand'),
  'Bayerische S 3/6': s36ServicePoints('sand'),
  'Preußische S 9': s9ServicePoints('sand'),
  'Preußische P 3.1': s1ServicePoints('sand'),
  'Mecklenburgische P 3.1': s1ServicePoints('sand'),
  'Preußische G 1': s1ServicePoints('sand', G1),
  'Preußische G 2': s1ServicePoints('sand', G2),
  'Preußische G 4.1': s1ServicePoints('sand', G41),
  'Preußische G 4.2': s1ServicePoints('sand', G42),
  'Preußische G 4.3': s1ServicePoints('sand', G43),
  'Preußische G 5.1': s1ServicePoints('sand', G51),
  'Preußische G 5.4': s1ServicePoints('sand', G54),
  'Preußische P 1': s1ServicePoints('sand', P1),
  'Preußische P 2': s1ServicePoints('sand', P2),
  'Mecklenburgische P 2': s1ServicePoints('sand', P2M),
  'Preußische P 3.2': s1ServicePoints('sand', P32),
  'Preußische S 1': s1ServicePoints('sand'),
  'Preußische S 3': s3ServicePoints('sand'),
  'Elsaß-Lothringische S 3': s3ServicePoints('sand'),
  'Elsaß-Lothringische S 4': s3ServicePoints('sand'),
  'Preußische S 4': s3ServicePoints('sand', 's4'),
  ...p42Entries(s3ServicePoints('sand', 'p42')),
  'Sächsische VIII V1': s3ServicePoints('sand', 'viiiv1'),
  'Preußische S 2': s3ServicePoints('sand', 's2'),
  'Preußische S 7': s3ServicePoints('sand', 's7'),
  'Preußische P 7': s3ServicePoints('sand', 'p7'),
  'Preußische P 10': s3ServicePoints('sand', 'p10'),
  'Preußische P 6': s3ServicePoints('sand', 'p6'),
  'Sächsische XII H2': s3ServicePoints('sand', 'xiih2'),
  'Preußische P 4.1': s3ServicePoints('sand', 'p41'),
  'Oldenburgische P 4.1': s3ServicePoints('sand', 'p41o'),
  'Oldenburgische S 5.2': s3ServicePoints('sand', 's52o'),
  'Oldenburgische S 3': s3ServicePoints('sand', 's3o'),
  'Preußische S 5.2': s3ServicePoints('sand', 's52'),
  'Preußische S 6': s3ServicePoints('sand', 's6'),
  'Preußische S 10': s3ServicePoints('sand', 's10'),
  'Preußische S 10.2': s3ServicePoints('sand', 's102'),
  'Preußische S 10.1': s3ServicePoints('sand', 's101'),
  'Elsaß-Lothringische S 10.1': s3ServicePoints('sand', 's101'),
  'Elsaß-Lothringische S 10.1 von Borries': s3ServicePoints('sand', 's101'),
  'Elsaß-Lothringische S 5': s3ServicePoints('sand', 's51', S5EL),
  'Preußische S 5.1': s3ServicePoints('sand', 's51'),
  'Preußische G 10': g10lServicePoints('sand'),
  'Elsaß-Lothringische G 10': g10lServicePoints('sand'),
  ...earlyEntries((k) => earlyServicePoints('sand', k)),
  ...g12Entries((r) => g12ServicePoints('sand', r)),
  'Preußische G 3': g3ServicePoints('sand'),
  'Elsaß-Lothringische G 3': g3ServicePoints('sand'),
  'Mecklenburgische G 3': g3ServicePoints('sand'),
  ...p8Entries([
    anchor('sand:front', 'engine', {
      ...P8_SAND_INLET,
      x: P8_SAND_INLET.x - P8_ART_CENTER - P8_ENGINE_CENTER,
    }),
  ]),
};

export function sandFillingAnchors(
  model: string,
  pose: Point & { angle: number },
  parts?: Partial<Record<VehiclePartId, Point & { angle: number }>>,
) {
  return serviceAnchors(SAND_ANCHORS[model] ?? [], model, pose, parts);
}
