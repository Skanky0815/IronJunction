import { bayTank } from '../../shared/bay-tanks';
import { topfSpec } from '../../shared/topf';
import { S5EL } from '../../shared/s5el-geometry';
import { regionOf } from '../../shared/t3-regional';
import { a1Keys, a1Center } from '../../shared/saxon-a1';
import { a10CabOffset, a10Keys } from '../../shared/saxon-a10';
import { G9, G71, G72, G73, G82, G83 } from '../../shared/g9-geometry';
import { DII } from '../../shared/dii-geometry';
import { XVIIIH } from '../../shared/xviiih-geometry';
import { BAY55 } from '../../shared/bay55-geometry';
import { G34H } from '../../shared/g34h-geometry';
import { P35N } from '../../shared/p35n-geometry';
import {
  P31,
  G41,
  G42,
  G43,
  G51,
  G54,
  G2,
  G1,
  P1,
  P2,
  P2M,
  P32,
  S1,
} from '../../shared/s1-geometry';
import { p42Entries } from '../../shared/p42-family';
import {
  S3,
  S4,
  S51,
  VIIIV1,
  S2,
  S7,
  P7,
  P10,
  P6,
  XIIH2,
  P41,
  P42,
  P41O,
  S52O,
  S3O,
  S52,
  S6,
  S10,
  S102,
  S101,
} from '../../shared/s3-geometry';
import { cityLayouts } from '../../rendering/t11-layout';
import { G80 } from '../../shared/g80-geometry';
import { G81 } from '../../rendering/g81-spec';
import { G3, G3_EL_TENDER } from '../../rendering/g3-spec';
import { S9 } from '../../rendering/s9-spec';
import { P8 } from '../../rendering/p8-spec';
import { axles as s36Axles } from '../../rendering/s36-gear';
import { T3_GEOMETRY } from '../../shared/t3-geometry';
import { T161, T161_EL } from '../../shared/t161-geometry';
import { G10L } from '../../shared/g10l-geometry';
import { GT44 } from '../../shared/gt44-geometry';
import { ITV } from '../../shared/itv-geometry';
import { VIB } from '../../shared/vib-geometry';
import { WT5 } from '../../shared/wt5-geometry';
import { VIC } from '../../shared/vic-geometry';
import { DXI } from '../../shared/dxi-geometry';
import { isP8, P8_ART_CENTER, P8_TENDER_GAP } from '../../shared/p8-geometry';
import { isPtl } from '../../shared/ptl-geometry';
import { isT18, T18 } from '../../shared/t18-geometry';
import { earlyKey, isG12 } from '../../shared/g12-family';
import { cassel, g12 } from '../../shared/g12-geometry';
import { wagonClass } from '../../simulation/wagon-classes';
import type { Vehicle } from '../../shared/types';

const BOGIE_LENGTH = 15;
const BOGIE_INSET = 3.2;
const BOGIE_HALF_BASE = 1.1;
const WAGON_BASE = 0.26;
const DRIVER_SPACING = 2.6;

const express = new Map([
  ['Preußische S 3', S3],
  ['Elsaß-Lothringische S 3', S3],
  ['Elsaß-Lothringische S 4', S3],
  ['Preußische S 4', S4],
  ['Preußische S 5.1', S51],
  ['Elsaß-Lothringische S 5', S5EL],
  ['Sächsische VIII V1', VIIIV1],
  ['Preußische S 2', S2],
  ['Preußische S 7', S7],
  ['Preußische P 7', P7],
  ['Preußische P 10', P10],
  ['Preußische P 6', P6],
  ['Sächsische XII H2', XIIH2],
  ['Preußische P 4.1', P41],
  ...Object.entries(p42Entries(P42)),
  ['Oldenburgische P 4.1', P41O],
  ['Oldenburgische S 5.2', S52O],
  ['Oldenburgische S 3', S3O],
  ['Preußische S 5.2', S52],
  ['Preußische S 6', S6],
  ['Preußische S 10', S10],
  ['Preußische S 10.2', S102],
  ['Preußische S 10.1', S101],
  ['Elsaß-Lothringische S 10.1', S101],
  ['Elsaß-Lothringische S 10.1 von Borries', S101],
]);

const layouts = new Map<string, readonly number[]>([
  ['Preußische T 3', T3_GEOMETRY.axles],
  ['Preußische T 16.1', T161.axles],
  [T161_EL.model, T161.axles],
  ['Preußische G 3', [...G3.tenderAxles, ...G3.axles]],
  ['Elsaß-Lothringische G 3', [...G3_EL_TENDER, ...G3.axles]],
  ['Mecklenburgische G 3', [...G3.tenderAxles, ...G3.axles]],
  [
    G71.model,
    [
      ...G80.axles.map((x) => x + G80.shift + G71.shift),
      ...G71.drivers.map((x) => x + G80.shift - G71.shift),
    ],
  ],
  [
    G72.model,
    [
      ...G80.axles.map((x) => x + G80.shift + G72.shift),
      ...G72.drivers.map((x) => x + G80.shift - G72.shift),
    ],
  ],
  [
    G73.model,
    [
      ...G80.axles.map((x) => x + G80.shift + G73.shift),
      ...G73.drivers.map((x) => x - G73.setback + G80.shift - G73.shift),
      G73.pilot + G80.shift - G73.shift,
    ],
  ],
  [
    G9.model,
    [
      ...G80.axles.map((x) => x + G80.shift + G9.shift),
      ...G9.drivers.map((x) => x + G80.shift - G9.shift),
    ],
  ],
  ['Preußische G 4.1', [...G41.tenderAxles, ...G41.drivers]],
  ['Preußische G 4.2', [...G42.tenderAxles, ...G42.drivers]],
  ['Preußische G 4.3', [...G43.tenderAxles, ...G43.drivers]],
  ['Preußische G 5.1', [...G51.tenderAxles, ...G51.drivers, G51.leading]],
  ['Preußische G 5.4', [...G54.tenderAxles, ...G54.drivers, G54.leading]],
  ['Preußische G 2', [...G2.tenderAxles, G2.trailing, ...G2.drivers]],
  ['Preußische G 1', [...G1.tenderAxles, ...G1.drivers]],
  [G80.model, [...G80.axles, ...G80.drivers].map((x) => x + G80.shift)],
  [
    G82.model,
    [
      ...G82.tenderAxles.map((x) => x + G82.endShift),
      ...G82.drivers.map((x) => x + G82.gearShift - G82.endShift),
      G82.pilot - G82.endShift,
    ],
  ],
  [
    G83.model,
    [
      ...G83.tenderAxles.map((x) => x + G83.endShift),
      ...G83.drivers.map((x) => x + G83.gearShift - G83.endShift),
      G83.pilot - G83.endShift,
    ],
  ],
  ['Preußische G 8.1', [...G81.tenderAxles, ...G81.axles]],
  ['Elsaß-Lothringische G 8.1', [...G81.tenderAxles, ...G81.axles]],
  ['Mecklenburgische G 8.1', [...G81.tenderAxles, ...G81.axles]],
  [
    'Preußische G 10',
    [...G81.tenderAxles.map((x) => x - G10L.extension), ...G10L.axles],
  ],
  [
    'Elsaß-Lothringische G 10',
    [...G81.tenderAxles.map((x) => x - G10L.extension), ...G10L.axles],
  ],
  [
    'Preußische S 9',
    [...S9.tenderAxles, S9.trailing, ...S9.axles, ...S9.leading],
  ],
  [XVIIIH.model, XVIIIH.axles],
  [BAY55.model, BAY55.axles],
  [G34H.model, G34H.axles],
  [P35N.model, P35N.axles],
  ['Bayerische S 3/6', s36Axles],
  [DII.model, [...DII.axles].reverse()],
  ['Bayerische R 3/3', [-1.87, -0.07, 1.73]],
  ['Bayerische D XI', [DXI.rear, -0.53, 0.57, 2.32]],
  [VIB.model, VIB.axles],
  [WT5.model, WT5.axles],
  [VIC.model, [-4.2, -1.75, 0.1, 2.25, 4.7]],
  [GT44.model, [...GT44.axles, ...GT44.axles.map((x) => x + GT44.spacing)]],
  [ITV.model, [-ITV.pivot, ITV.pivot].flatMap((x) => [x - 1, x + 1])],
]);
for (const city of Object.values(cityLayouts))
  layouts.set(
    city.model,
    'bogieRear' in city
      ? [...city.axles, city.leadingAxle, city.bogieRear]
      : 'trailingAxle' in city
        ? [...city.axles, city.leadingAxle, city.trailingAxle]
        : 'leadingAxle' in city
          ? [...city.axles, city.leadingAxle]
          : city.axles,
  );
for (const [model, g] of express)
  layouts.set(
    model,
    [
      ...g.tenderAxles,
      ...g.drivers,
      ...g.leading,
      ...(g === S7 ? [S7.trailing] : g === P10 ? [P10.trailing] : []),
    ].map((x) => x + g.shift),
  );
for (const [model, g] of Object.entries({
  'Preußische S 1': S1,
  'Preußische P 3.1': P31,
  'Mecklenburgische P 3.1': P31,
  'Preußische P 1': P1,
  'Preußische P 2': P2,
  'Mecklenburgische P 2': P2M,
  'Preußische P 3.2': P32,
}))
  layouts.set(model, [...g.tenderAxles, ...g.drivers, g.leading]);

function modelAxles(model: string, length: number) {
  if (regionOf(model))
    return T3_GEOMETRY.axles.map((x) => x + T3_GEOMETRY.center);
  if (isPtl(model)) return [-1.515, 1.685];
  if (isT18(model))
    return [
      ...[-T18.pivot, T18.pivot].flatMap((x) => [
        x - T18.halfWheelbase,
        x + T18.halfWheelbase,
      ]),
      -2.05,
      0,
      2.05,
    ];
  if (isP8(model))
    return [
      ...P8.tenderAxles.map((x) => x - P8_TENDER_GAP),
      ...P8.axles,
      ...P8.leading,
    ].map((x) => x - P8_ART_CENTER);
  if (isG12(model) || earlyKey(model))
    return freightAxles(length, !!earlyKey(model));
  return layouts.get(model);
}

function freightAxles(length: number, early: boolean) {
  const g = early ? cassel : g12;
  const extra = Math.max(0, length - g12.length);
  const inset = Math.max(0, g12.length - length) / 2;
  const extension = early ? cassel.extension : 0;
  const shift = extra / 2 - extension;
  const tail = early ? extra - extension : 0;
  const tender = g.tender.map((x, i) => x + shift + inset - (i < 2 ? tail : 0));
  return [
    ...tender,
    ...g.axles.map((x) => x + g.drive + shift - inset),
    g.leading + shift - inset,
  ];
}

type Stock = Pick<Vehicle, 'kind' | 'length'> &
  Partial<Pick<Vehicle, 'model' | 'facing' | 'brakeCab'>>;
export function axlesOf(v: Stock): number[] {
  if (v.kind === 'locomotive') {
    const actual = v.model && modelAxles(v.model, v.length);
    if (actual) return actual.map((x) => x * (v.facing ?? 1));
    const count = Math.max(3, Math.round(v.length / DRIVER_SPACING) - 1);
    const middle = (count - 1) / 2;
    return Array.from({ length: count }, (_, i) =>
      i === middle ? 0 : (i - middle) * DRIVER_SPACING,
    );
  }

  return wagonAxles(v);
}

function wagonAxles(v: Stock) {
  const spec = v.model ? wagonClass(v.model) : null;
  const count = spec?.axles ?? (v.length < BOGIE_LENGTH ? 2 : 4);
  const base =
    topfSpec(v.model)?.axleBase ??
    bayTank(v.model)?.axleBase ??
    (v.brakeCab ? spec?.withCab?.axleBase : undefined) ??
    spec?.axleBase;
  if (count === 4 || count === 6) {
    const bogie = spec?.bogieBase
      ? spec.bogieBase / 2
      : v.length / 2 - BOGIE_INSET;
    const half = base ? base / 2 : BOGIE_HALF_BASE;
    return [-bogie, bogie].flatMap((x) =>
      count === 6 ? [x - half, x, x + half] : [x - half, x + half],
    );
  }
  const shift =
    spec && a1Keys.includes(spec.key)
      ? a1Center
      : v.brakeCab && spec && a10Keys.includes(spec.key)
        ? a10CabOffset
        : 0;
  const offset = -shift * (v.facing ?? 1);
  const span = base ?? v.length * 2 * WAGON_BASE;
  return Array.from(
    { length: count },
    (_, i) => offset + span * (i / (count - 1) - 0.5),
  );
}
