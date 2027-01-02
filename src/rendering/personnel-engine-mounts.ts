import { g41Crew } from './g41-model';
import { isG3Model } from '../shared/g3-geometry';
import { isG10 } from '../shared/vehicle-parts';
import { t161Entries, isT161 } from '../shared/t161-geometry';
import { schwerinAnchors } from './t4m-model';
import { t3Entries, regionOf, regionalInset } from '../shared/t3-regional';
import { goodsVariant } from '../shared/g9-geometry';
import { modelAnchors } from './g81-model';
import { DII } from '../shared/dii-geometry';
import { diiAnchors } from './dii-gear';
import { XVIIIH, xviiihOffset } from '../shared/xviiih-geometry';
import { BAY55, bay55Offset } from '../shared/bay55-geometry';
import { G34H, g34hOffset } from '../shared/g34h-geometry';
import { P35N, p35nOffset } from '../shared/p35n-geometry';
import { p35nCrew } from './p35n-gear';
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
} from '../shared/s1-geometry';
import { p42Entries } from '../shared/p42-family';
import { t13Entries, t13Model } from '../shared/t13-layout';
import { unionAnchors } from './t13-model';
import { earlyEngineCenter } from '../shared/g12-geometry';
import { t12Entries, t9Entries } from '../shared/t11-geometry';
import { cityBase, cityKey, cityLayouts } from './t11-layout';
import { cityAnchors } from './t11-variants';
import { isP8, p8Entries } from '../shared/p8-geometry';
import { isPtl } from '../shared/ptl-geometry';
import { isT18 } from '../shared/t18-geometry';
import {
  earlyKey,
  isG12,
  earlyEntries,
  g12Entries,
} from '../shared/g12-family';
import { VIB } from '../shared/vib-geometry';
import { WT5 } from '../shared/wt5-geometry';
import { VIC } from '../shared/vic-geometry';
import { vibCrew } from './vib-anchors';
import { wt5Crew } from './wt5-anchors';
import { vicCrew } from './vic-anchors';
import { GT44 } from '../shared/gt44-geometry';
import { gt44Anchors } from './gt44-gear';
import { ITV } from '../shared/itv-geometry';
import { itvAnchors } from './itv-model';
import { r33Anchors } from './r33-gear';
import { dxiAnchors } from './dxi-gear';
import { ptlAnchors } from './ptl-gear';
import { s36Offset } from '../shared/s36-geometry';
import { s36Crew } from './s36-anchors';
import { anchors as t18Anchors } from './t18-anchors';
import { s1Crew, s1DisplayOffset } from './s1-model';
import {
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
} from '../shared/s3-geometry';
import { expressCrew } from './s3-model';
import { g10lAnchors } from './g10l-anchors';
import { g12Anchors } from './g12-anchors';
import { g10lDisplayOffset } from './g10l-model';
import { earlyEngineAnchors, g12DisplayOffset } from './g12-model';
import { t161CrewAnchors } from './t161-anchors';
import { p8Anchors } from './p8-anchors';
import { p8DisplayOffset } from './p8-model';
import { s9CrewAnchors } from './s9-anchors';
import { g3CrewAnchors } from './g3-anchors';
import { g3DisplayOffset } from './g3-model';
import { s9DisplayOffset } from './s9-model';
import type { Vehicle } from '../shared/types';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { personnelPose } from './personnel-poses';
import type { PersonnelPose } from './personnel-poses';

import { g81DisplayOffset } from './g81-model';
import { t3AttachmentAnchors } from './t3-attachment-anchors';
import { t11Anchors } from './t11-anchors';
const gt44Crew = gt44Anchors();
const itvCrew = itvAnchors();
const dii = diiAnchors();
const r33 = r33Anchors();
const dxi = dxiAnchors();
const ptl = ptlAnchors(0);
export function locomotivePersonnel(
  v: Pick<Vehicle, 'model'>,
  component = false,
  toward: 1 | -1 = 1,
  player = false,
) {
  const anchors = engineAnchors(v.model);
  if (!anchors) return [];
  const driver = anchors['crew:driver'],
    fireman = anchors['crew:fireman'],
    rest = anchors['crew:driver-rest'];
  const offset = component ? componentOffset(v.model) : 0;
  const at = { ...driver, x: driver.x + offset };
  return [
    ...(player
      ? []
      : toward === 1
        ? placedPersonnel('driver', at, 0, forwardPose(driver, rest))
        : placedPersonnel(
            'driver',
            turnedSpot(v.model, at),
            Math.PI,
            lookingBack(personnelPose('driver')),
          )),
    ...placedPersonnel('fireman', { ...fireman, x: fireman.x + offset }),
  ];
}
const expressCabs = new Map([
  ['Preußische S 3', S3],
  ['Elsaß-Lothringische S 3', S3],
  ['Elsaß-Lothringische S 4', S3],
  ['Preußische S 4', S4],
  ['Preußische S 5.1', S51],
  ['Elsaß-Lothringische S 5', S51],
  ...Object.entries(p42Entries(P42)),
  ['Sächsische VIII V1', VIIIV1],
  ['Preußische S 2', S2],
  ['Preußische S 7', S7],
  ['Preußische P 7', P7],
  ['Preußische P 10', P10],
  ['Preußische P 6', P6],
  ['Sächsische XII H2', XIIH2],
  ['Preußische P 4.1', P41],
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
function componentOffset(model: string) {
  if (isG10(model)) return g10lDisplayOffset('engine');
  if (earlyKey(model)) return -earlyEngineCenter;
  if (isG12(model)) return g12DisplayOffset('engine');
  if (isP8(model)) return p8DisplayOffset('engine');
  if (model === XVIIIH.model) return xviiihOffset('engine');
  if (model === BAY55.model) return bay55Offset('engine');
  if (model === G34H.model) return g34hOffset('engine');
  if (model === P35N.model) return p35nOffset('engine');
  if (model === 'Bayerische S 3/6') return s36Offset('engine');
  if (model === 'Preußische S 9') return s9DisplayOffset('engine');
  if (model === 'Preußische G 1') return -G1.engineCenter;
  if (model === 'Preußische G 2') return -G2.engineCenter;
  if (model === 'Preußische G 4.1') return -G41.engineCenter;
  if (model === 'Preußische G 4.2') return -G42.engineCenter;
  if (model === 'Preußische G 4.3') return -G43.engineCenter;
  if (model === 'Preußische G 5.1') return -G51.engineCenter;
  if (model === 'Preußische G 5.4') return -G54.engineCenter;
  if (model === 'Preußische P 1') return -P1.engineCenter;
  if (model === 'Preußische P 2') return -P2.engineCenter;
  if (model === 'Mecklenburgische P 2') return -P2M.engineCenter;
  if (model === 'Preußische P 3.2') return -P32.engineCenter;
  if (singleCab.has(model)) return s1DisplayOffset('engine');
  const express = expressCabs.get(model);
  if (express) return -express.engineCenter;
  if (isG3Model(model)) return g3DisplayOffset('engine');
  return g81DisplayOffset('engine', goodsVariant(model));
}
function forwardPose(driver: Vec3, rest: Vec3) {
  const pose = personnelPose('driver');
  pose.elbows[1].z = rest.z - driver.z;
  pose.hands[1] = point(
    rest.x - driver.x,
    rest.y - driver.y,
    rest.z - driver.z,
  );
  return pose;
}
const TURNED: Record<string, [number, number]> = {
  [DII.model]: [0.43, 0],
  'Bayerische R 3/3': [0.43, 0],
  ...t3Entries<[number, number]>(() => [0.85, 0.08]),
  ...t161Entries<[number, number]>([0.65, 0]),
  'Preußische T 20': [0.85, 0.08],
  'Preußische T 16': [0.85, 0.08],
  'Elsaß-Lothringische T 16': [0.85, 0.08],
  'Preußische T 15': [0.85, 0.08],
  'Preußische T 14.1': [0.85, 0.08],
  'Preußische T 14': [0.85, 0.08],
  'Elsaß-Lothringische T 14': [0.85, 0.08],
  'Preußische T 10': [0.85, 0.08],
  'Preußische T 8': [0.85, 0.08],
  'Preußische T 7': [0.85, 0.08],
  'Preußische T 6': [0.85, 0.08],
  'Preußische T 5.2': [0.85, 0.08],
  'Oldenburgische T 5.1': [0.85, 0.08],
  'Preußische T 5.1': [0.85, 0.08],
  'Preußische T 9.1': [0.85, 0.08],
  'Preußische T 9.2': [0.85, 0.08],
  ...t13Entries<[number, number]>([0.85, 0.08]),
  ...t9Entries<[number, number]>([0.85, 0.08]),

  ...t12Entries<[number, number]>([0.85, 0.08]),
  'Preußische T 1': [0.85, 0.08],
  'Preußische T 2': [0.85, 0.08],
  'Preußische T 4.2': [0.85, 0.08],
  'Mecklenburgische T 4': [0.85, 0.08],
  'Sächsische IV T': [0.85, 0.08],
  'Sächsische V T': [0.85, 0.08],
  'Sächsische XI HT': [0.85, 0.08],
  'Preußische T 4.3': [0.85, 0.08],
  'Preußische T 4.1': [0.85, 0.08],
  'Preußische T 0': [0.85, 0.08],
  'Preußische T 11': [0.85, 0.08],
  'Preußische G 7.1': [0.65, 0],
  'Preußische G 7.2': [0.65, 0],
  'Preußische G 7.3': [0.65, 0],
  'Preußische G 8.2': [0.65, 0],
  'Preußische G 8.3': [0.65, 0],
  'Preußische G 9': [0.65, 0],
  'Preußische G 8': [0.65, 0],
  'Preußische G 8.1': [0.65, 0],
  'Elsaß-Lothringische G 8.1': [0.65, 0],
  'Mecklenburgische G 8.1': [0.65, 0],
  'Preußische G 10': [0.5, 0.08],
  'Elsaß-Lothringische G 10': [0.5, 0.08],
  ...earlyEntries<[number, number]>(() => [0.5, 0.08]),
  ...g12Entries<[number, number]>(() => [0.5, 0.08]),
  ...p8Entries<[number, number]>([0.5, 0.08]),
  [XVIIIH.model]: [0.08, 0.07],
  [BAY55.model]: [0.08, 0.07],
  [G34H.model]: [0.08, 0.07],
  [P35N.model]: [0.08, 0.07],
  'Bayerische S 3/6': [0.08, 0.07],
  'Preußische S 9': [0.5, 0.08],
  'Preußische P 3.1': [0.4, 0.08],
  'Mecklenburgische P 3.1': [0.4, 0.08],
  'Preußische G 1': [0.4, 0.08],
  'Preußische G 2': [0.4, 0.08],
  'Preußische G 4.1': [0.4, 0.08],
  'Preußische G 4.2': [0.4, 0.08],
  'Preußische G 4.3': [0.4, 0.08],
  'Preußische G 5.1': [0.4, 0.08],
  'Preußische G 5.4': [0.4, 0.08],
  'Preußische P 1': [0.4, 0.08],
  'Preußische P 2': [0.4, 0.08],
  'Mecklenburgische P 2': [0.4, 0.08],
  'Preußische P 3.2': [0.4, 0.08],
  'Preußische S 1': [0.4, 0.08],
  'Preußische S 3': [0.4, 0.08],
  'Elsaß-Lothringische S 3': [0.4, 0.08],
  'Elsaß-Lothringische S 4': [0.4, 0.08],
  'Preußische S 4': [0.4, 0.08],
  ...p42Entries<[number, number]>([0.4, 0.08]),
  'Sächsische VIII V1': [0.4, 0.08],
  'Preußische S 2': [0.4, 0.08],
  'Preußische S 7': [0.4, 0.08],
  'Preußische P 7': [0.4, 0.08],
  'Preußische P 10': [0.4, 0.08],
  'Preußische P 6': [0.4, 0.08],
  'Sächsische XII H2': [0.4, 0.08],
  'Preußische P 4.1': [0.4, 0.08],
  'Oldenburgische P 4.1': [0.4, 0.08],
  'Oldenburgische S 5.2': [0.4, 0.08],
  'Oldenburgische S 3': [0.4, 0.08],
  'Preußische S 5.2': [0.4, 0.08],
  'Preußische S 6': [0.4, 0.08],
  'Preußische S 10': [0.4, 0.08],
  'Preußische S 10.2': [0.4, 0.08],
  'Preußische S 10.1': [0.4, 0.08],
  'Elsaß-Lothringische S 10.1': [0.4, 0.08],
  'Elsaß-Lothringische S 10.1 von Borries': [0.4, 0.08],
  'Preußische S 5.1': [0.4, 0.08],
  'Elsaß-Lothringische S 5': [0.4, 0.08],
  'Preußische G 3': [0.4, 0.08],
  'Elsaß-Lothringische G 3': [0.4, 0.08],
  'Mecklenburgische G 3': [0.4, 0.08],
};
function turnedSpot(model: string, at: Vec3) {
  const [step, drop] = TURNED[model] ?? [0, 0];
  return { ...at, x: at.x + step, z: at.z - drop };
}
const mirrored = (p: Vec3) => point(p.x, -p.y, p.z);
function lookingBack(pose: PersonnelPose): PersonnelPose {
  return {
    hip: mirrored(pose.hip),
    shoulder: mirrored(pose.shoulder),
    head: mirrored(pose.head),
    feet: [mirrored(pose.feet[0]), mirrored(pose.feet[1])],
    knees: [mirrored(pose.knees[0]), mirrored(pose.knees[1])],
    elbows: [mirrored(pose.elbows[0]), mirrored(pose.elbows[1])],
    hands: [mirrored(pose.hands[0]), mirrored(pose.hands[1])],
  };
}
const prairieCrew = new Map([
  [VIB.model, vibCrew],
  [WT5.model, wt5Crew],
  [VIC.model, vicCrew],
]);
const tenderModels = [XVIIIH.model, BAY55.model, G34H.model, P35N.model];
function engineAnchors(model: string) {
  if (prairieCrew.has(model)) return prairieCrew.get(model)!;
  if (model === GT44.model) return gt44Crew;
  if (model === ITV.model) return itvCrew;
  if (model === DII.model) return dii;
  if (model === 'Bayerische R 3/3') return r33;
  if (model === 'Bayerische D XI') return dxi;
  if (isPtl(model)) return ptl;
  return mainlineAnchors(model);
}

function mainlineAnchors(model: string) {
  if (isG10(model)) return g10lAnchors('engine');
  const key = earlyKey(model);
  if (key) return earlyEngineAnchors(key);
  if (isG12(model)) return g12Anchors('engine', true);
  if (isP8(model)) return p8Anchors('engine');
  if (tenderModels.includes(model)) return p35nCrew;
  if (model === 'Bayerische S 3/6') return s36Crew;
  if (model === 'Preußische S 9') return s9CrewAnchors();
  if (model === 'Preußische G 4.1') return g41Crew();
  if (model === 'Preußische G 4.2') return g41Crew(G42);
  if (model === 'Preußische G 4.3') return g41Crew(G43);
  if (shiftedCab.has(model)) return s1Crew(G51.cabShift);
  if (singleCab.has(model)) return s1Crew();
  const express = expressCabs.get(model);
  if (express) return expressCrew(express, express.shift);
  if (isG3Model(model)) return g3CrewAnchors();
  if (model === 'Preußische T 3' || regionOf(model))
    return t3AttachmentAnchors(regionOf(model) ? regionalInset : 0);
  if (isT18(model)) return t18Anchors;
  if (isT161(model)) return t161CrewAnchors();
  return tankOrGoodsCrew(model);
}
function tankOrGoodsCrew(model: string) {
  const union = t13Model(model);
  if (union) return unionAnchors(union);
  if (model === cityLayouts.t4m.model) return schwerinAnchors();
  if (cityLayouts[cityKey(model)].model === model)
    return cityAnchors(cityBase(cityKey(model)), t11Anchors());
  return goodsCrew(model);
}
function goodsCrew(model: string) {
  const key = goodsVariant(model);
  if (
    !key &&
    model !== 'Preußische G 8.1' &&
    model !== 'Elsaß-Lothringische G 8.1' &&
    model !== 'Mecklenburgische G 8.1'
  )
    return null;
  const a = modelAnchors('engine', key);
  return {
    'crew:driver': a['crew:right'],
    'crew:fireman': a['crew:left'],
    'crew:driver-rest': point(
      a['crew:right'].x + 0.45,
      1.31,
      key === 'g82' || key === 'g83' ? 2.88 : 2.51,
    ),
  };
}

const shiftedCab = new Set(['Preußische G 5.1', 'Preußische G 5.4']);
const singleCab = new Set([
  'Preußische S 1',
  'Preußische P 3.1',
  'Mecklenburgische P 3.1',
  'Preußische G 1',
  'Preußische G 2',
  'Preußische P 1',
  'Preußische P 2',
  'Mecklenburgische P 2',
  'Preußische P 3.2',
]);
