import { bayCovered } from '../shared/bay-covered';
import { bayCoveredAnchors } from './bay-covered';
import { topfEntry } from './topf-vehicle';
import { FELD_MODEL } from '../shared/beer-wagon';
import { saxSsmlStyle } from '../shared/ssml-geometry';
import { VIB } from '../shared/vib-geometry';
import { WT5 } from '../shared/wt5-geometry';
import { placedVib } from './vib-model';
import { placedWt5 } from './wt5-model';
import { DII } from '../shared/dii-geometry';
import { placedDii } from './dii-model';
import { GT44 } from '../shared/gt44-geometry';
import { placedGt44 } from './gt44-model';
import { vic, placedVic } from './vic-model';
import { BAY243 as B } from '../shared/bay243';
import { placedBay243 } from './bay243';
import { ITV } from '../shared/itv-geometry';
import { placedItv } from './itv-model';
import { R33 } from '../shared/r33-geometry';
import { DXI } from '../shared/dxi-geometry';
import { placedR33 } from './r33-model';
import { placedDxi } from './dxi-model';
import { placedGwl } from './bay-gwl';
import { placedPost } from './bay-post';
import { LOCAL_SEATING } from './bay-local-interior';
import { localKey } from '../shared/bay-local-spec';
import { placedLocal } from './bay-local';
import { ptlModel } from './ptl-prussian';
import { ptlAnchors } from './ptl-gear';
import { T18 } from '../shared/t18-geometry';
import { t18Variant } from './t18-variant';
import { isEsslingen } from '../shared/esslingen';
import { containsBeer } from './beer-wagon-vehicle';
import { beerAnchors } from './beer-wagon-anchors';
import { placedBeerWagon } from './beer-wagon';
import { containsA8, a8Anchors, placedA8 } from './a8-model';
import { containsOt, otAnchors, placedOt } from './ot-model';
import { containsT161 } from './t161-vehicle';
import { t161VehicleParts } from './t161-model';
import { placedShort, shortAnchors, containsShort } from './short-wagon';
import { containsKessel } from './kessel-layout';
import { containsNm } from './nm-vehicle';
import { nmVehicleParts, nmAnchors } from './nm-model';
import { placedKessel, kesselAnchors } from './kessel-model';
import { containsGml } from './gml-vehicle';
import { placedGml, gmlAnchors } from './gml-model';
import { containsIic13 } from './iic13-vehicle';
import { placedIic13 } from './iic13-model';
import { iic13Anchors } from './iic13-anchors';
import { containsFischwagen } from './fischwagen-vehicle';
import { placedFischwagen, fischwagenAnchors } from './fischwagen-model';
import { containsPfw } from './pfw-vehicle';
import { placedPfw } from './pfw-model';
import { pfwAnchors } from './pfw-anchors';
import { containsSsml } from './ssml-vehicle';
import { placedSsml, ssmlAnchors } from './ssml-model';
import { flatWagonVariant, containsFlatWagon } from './flat-wagon-vehicle';
import { placedFlatWagon, flatWagonAnchors } from './flat-wagon-model';
import { hrmzVehicleParts, hrmzVehicleAnchors } from './hrmz-vehicle';
import { PW4_ENTRY } from './pw4-catalog';
import { placedOmmkParts } from './ommk-model';
import {
  ommkVehicleVariant,
  containsOmmkVehicle,
  OMMK_ANCHORS,
} from './ommk-vehicle';
import type { Vehicle } from '../shared/types';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { smlAnchors } from './sml-anchors';
import type { AnchorNames } from './vehicle-catalog-anchors';
import {
  COACH_ANCHORS,
  LEGACY_ANCHORS,
  MODULAR_ANCHORS,
} from './vehicle-catalog-anchors';
import { expressVehicleVariant } from './express-coach-vehicle';
import { placedExpressCoach } from './express-coach-model';
import { ccVehicleVariant } from './cc-vehicle';
import { placedCcParts } from './cc-model';
import { containsSml } from './sml-vehicle';
import { placedSmlParts } from './sml-model';
import { containsG10Vehicle } from './g10-vehicle-layout';
import { placedG10Parts } from './g10-model';
import { containsOmkVehicle } from './omk-vehicle-layout';
import { placedOmkParts } from './omk-model';
import { containsPwPost } from './pwpost-vehicle';
import { placedPostParts } from './post-model';
import { placedPwPostParts } from './pwpost-model';
import { containsPw } from './pw-vehicle';
import { placedPwParts } from './pw-model';
import { containsPw3Vehicle } from './pw3-vehicle';
import { placedPw3Parts } from './pw3-model';
import {
  coachVehicleLivery,
  containsCompartmentCoach,
} from './compartment-coach-vehicle';
import { placedCoachParts } from './compartment-coach-model';
import { containsT11Vehicle } from './t11-vehicle';
import { containsT3Vehicle } from './t3-vehicle';
import { vehicleKind } from './vehicle-kinds';
import type { Seating } from './seat-passengers';
import { COACH_SEATING } from './coach-passenger-model';
import { CC_SEATING } from './cc-passengers';
import { EXPRESS_SEATING } from './express-coach-passengers';
import type { VehicleKind } from './vehicle-kinds';
type Point = { x: number; y: number };
type Pose = Point & { angle: number };
export type VehicleHit = (
  v: Vehicle,
  pose: Pose,
  p: Point,
  padding: number,
) => boolean;
export type VehicleEntry = {
  parts?: (v: Vehicle) => PlacedPart[];
  anchors?: AnchorNames;
  contains?: VehicleHit;
  seating?: Seating;
  tailPoints?: (v: Vehicle) => Record<string, Vec3>;
};

const seatedHit: VehicleHit = (v, pose, p, padding) =>
  containsCompartmentCoach(pose, p, padding, v.length);
const poseHit =
  (hit: (pose: Pose, p: Point, padding: number) => boolean): VehicleHit =>
  (_v, pose, p, padding) =>
    hit(pose, p, padding);

export const VEHICLE_CATALOG: Record<VehicleKind, VehicleEntry> = {
  gt44: {
    parts: () => placedGt44(),
    anchors: MODULAR_ANCHORS,
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, GT44),
  },
  itv: {
    parts: () => placedItv(),
    anchors: MODULAR_ANCHORS,
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, ITV),
  },
  dii: {
    parts: () => placedDii(),
    anchors: MODULAR_ANCHORS,
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, DII),
  },
  r33: {
    parts: () => placedR33(),
    anchors: MODULAR_ANCHORS,
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, R33),
  },
  dxi: {
    parts: () => placedDxi(),
    anchors: MODULAR_ANCHORS,
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, DXI),
  },
  ptl: {
    parts: (v) => ptlModel(v.model)(),
    anchors: MODULAR_ANCHORS,
    contains: (v, pose, p, padding) =>
      containsT161(pose, p, padding, {
        length: v.length,
        chimney: ptlAnchors(0).chimney,
      }),
  },
  vib: {
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, VIB),
    parts: () => placedVib(),
    anchors: MODULAR_ANCHORS,
  },
  wt5: {
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, WT5),
    parts: () => placedWt5(),
    anchors: MODULAR_ANCHORS,
  },
  vic: {
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, vic),
    parts: () => placedVic(),
    anchors: MODULAR_ANCHORS,
  },
  t18: {
    contains: (_v, pose, p, padding) => containsT161(pose, p, padding, T18),
    parts: (v) => t18Variant(v.administration).placed(),
    anchors: MODULAR_ANCHORS,
  },
  t161: {
    contains: poseHit(containsT161),
    parts: t161VehicleParts,
    anchors: MODULAR_ANCHORS,
  },
  t11: {
    contains: (v, pose, p, padding) =>
      containsT11Vehicle(pose, p, padding, v.length),
  },
  t3: {
    contains: (v, pose, p, padding) =>
      containsT3Vehicle(pose, p, padding, v.length),
  },
  g81: {},
  p8: {},
  s36: {},
  xviiih: {},
  bay55: {},
  g34h: {},
  p35n: {},
  s9: {},
  g3: {},
  p31: {},
  p2: {},
  p32: {},
  s1: {},
  s3: {},
  s4: {},
  s6: {},
  s10: {},
  s101: {},
  s102: {},
  p42: {},
  viiiv1: {},
  xiih2: {},
  p41: {},
  p41o: {},
  s52o: {},
  s3o: {},
  s52: {},
  s51: {},
  g10l: {},
  g12: {},
  express: {
    parts: (v) => placedExpressCoach(expressVehicleVariant(v)!),
    anchors: MODULAR_ANCHORS,
    contains: seatedHit,
    seating: EXPRESS_SEATING,
  },
  gwl: {
    parts: () => placedGwl(0, false),
    anchors: MODULAR_ANCHORS,
    contains: (v, pose, p, padding) =>
      containsCompartmentCoach(pose, p, padding, v.length, 3.86),
  },
  pwpostl: {
    parts: () => placedPost(0, false),
    anchors: MODULAR_ANCHORS,
    contains: (v, pose, p, padding) =>
      containsCompartmentCoach(pose, p, padding, v.length, 3.86),
  },
  local: {
    seating: LOCAL_SEATING,
    parts: (v) => placedLocal(localKey(v.model)!),
    anchors: MODULAR_ANCHORS,
    contains: (v, pose, p, padding) =>
      containsCompartmentCoach(pose, p, padding, v.length, 3.86),
  },
  cc: {
    parts: (v) => placedCcParts(ccVehicleVariant(v)),
    anchors: MODULAR_ANCHORS,
    contains: seatedHit,
    seating: CC_SEATING,
  },
  hrmz: {
    parts: hrmzVehicleParts,
    anchors: MODULAR_ANCHORS,
    tailPoints: hrmzVehicleAnchors,
    contains: containsSml,
  },
  nm: {
    parts: nmVehicleParts,
    anchors: MODULAR_ANCHORS,
    tailPoints: (v) => {
      const t = bayCovered(v.model);
      return t ? bayCoveredAnchors(t) : nmAnchors(isEsslingen(v));
    },
    contains: containsNm,
  },
  gml: {
    parts: (v) => placedGml(v.brakeCab, v.load > 0),
    anchors: MODULAR_ANCHORS,
    tailPoints: (v) => gmlAnchors(v.brakeCab),
    contains: containsGml,
  },
  iic13: {
    parts: (v) => placedIic13(v.load > 0),
    anchors: MODULAR_ANCHORS,
    tailPoints: () => iic13Anchors(),
    contains: containsIic13,
  },
  v: {
    parts: (v) => placedA8(v.brakeCab, 0, undefined, v.model),
    anchors: MODULAR_ANCHORS,
    tailPoints: (v) => a8Anchors(v.brakeCab),
    contains: containsA8,
  },
  ot: {
    parts: (v) => placedOt(v),
    anchors: MODULAR_ANCHORS,
    tailPoints: () => otAnchors(),
    contains: containsOt,
  },
  bierwagen: {
    parts: (v) =>
      placedBeerWagon(v.brakeCab, 0, undefined, v.model === FELD_MODEL),
    anchors: MODULAR_ANCHORS,
    tailPoints: (v) => beerAnchors(v.brakeCab),
    contains: containsBeer,
  },
  fischwagen: {
    parts: () => placedFischwagen(),
    anchors: MODULAR_ANCHORS,
    tailPoints: fischwagenAnchors,
    contains: containsFischwagen,
  },
  shortWagon: {
    parts: (v) => placedShort(v),
    anchors: MODULAR_ANCHORS,
    tailPoints: shortAnchors,
    contains: containsShort,
  },
  topf: topfEntry,
  kessel: {
    parts: (v) => placedKessel(v.brakeCab, 0, v.number, v.model),
    anchors: MODULAR_ANCHORS,
    tailPoints: (v) => kesselAnchors(v.brakeCab, v.model),
    contains: containsKessel,
  },
  pfw: {
    parts: () => placedPfw(),
    anchors: MODULAR_ANCHORS,
    tailPoints: () => pfwAnchors(),
    contains: containsPfw,
  },
  ssml: {
    parts: (v) => placedSsml('empty', 0, undefined, saxSsmlStyle(v.model)),
    anchors: MODULAR_ANCHORS,
    tailPoints: ssmlAnchors,
    contains: containsSsml,
  },
  'flat-wagon': {
    parts: (v) => placedFlatWagon(flatWagonVariant(v)!, 'empty'),
    anchors: MODULAR_ANCHORS,
    tailPoints: (v) => flatWagonAnchors(flatWagonVariant(v)!),
    contains: containsFlatWagon,
  },
  sml: {
    parts: (v) => placedSmlParts(v.brakeCab, 'empty'),
    anchors: MODULAR_ANCHORS,
    tailPoints: (v) => smlAnchors(v.brakeCab),
    contains: containsSml,
  },
  g10: {
    parts: (v) => placedG10Parts(v.brakeCab ? 'closed' : 'plain'),
    anchors: LEGACY_ANCHORS,
    contains: containsG10Vehicle,
  },
  omk: {
    parts: (v) => placedOmkParts(v.brakeCab ? 'cab' : 'platform'),
    anchors: LEGACY_ANCHORS,
    contains: containsOmkVehicle,
  },
  ommk: {
    parts: (v) => placedOmmkParts(ommkVehicleVariant({ ...v, load: 0 })),
    anchors: OMMK_ANCHORS,
    contains: containsOmmkVehicle,
  },
  post: {
    parts: () => placedPostParts(),
    anchors: MODULAR_ANCHORS,
    contains: (v, pose, p, padding) =>
      containsPwPost(pose, p, padding, v.length),
  },
  pwpost: {
    parts: () => placedPwPostParts(),
    anchors: MODULAR_ANCHORS,
    contains: poseHit(containsPwPost),
  },
  pw: {
    parts: (v) => (v.model === B.model ? placedBay243() : placedPwParts()),
    anchors: MODULAR_ANCHORS,
    contains: (v, pose, p, padding) =>
      containsPw(pose, p, padding, v.model === B.model),
  },
  pw4: PW4_ENTRY,
  pw3: {
    parts: () => placedPw3Parts(),
    anchors: MODULAR_ANCHORS,
    contains: poseHit(containsPw3Vehicle),
  },
  'compartment-coach': {
    parts: (v) => placedCoachParts(coachVehicleLivery(v), 0, v.length),
    anchors: COACH_ANCHORS,
    contains: seatedHit,
    seating: COACH_SEATING,
  },
};
export function vehicleEntry(v: Vehicle) {
  const kind = vehicleKind(v);
  return kind ? VEHICLE_CATALOG[kind] : null;
}
export function modeledWagon(v: Vehicle) {
  const entry = vehicleEntry(v);
  return entry?.parts && entry.anchors
    ? {
        parts: entry.parts(v),
        anchors: entry.anchors,
        tailPoints: entry.tailPoints?.(v),
      }
    : null;
}
