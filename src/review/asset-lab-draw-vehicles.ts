import { drawLocal } from './asset-lab-local';
import { drawLabPtl } from './asset-lab-ptl';
import { drawLabS36 } from './asset-lab-s36';
import { drawLabT18 } from './asset-lab-t18';
import { drawBeer } from './asset-lab-beer';
import { drawLabShort } from './asset-lab-short';
import { drawLabKessel } from './asset-lab-kessel';
import { drawLabNm } from './asset-lab-nm-drawing';
import { drawWorkshop } from './asset-lab-workshop';
import { drawLabGml } from './asset-lab-gml-drawing';
import { drawLabIic13 } from './asset-lab-iic13-drawing';
import { drawLabA8 } from './asset-lab-a8';
import { drawLabOt } from './asset-lab-ot';
import { drawLabFischwagen } from './asset-lab-fischwagen';
import { drawLabPfw } from './asset-lab-pfw-drawing';
import { drawLabSsml } from './asset-lab-ssml-drawing';
import { drawLabFlatWagon } from './asset-lab-flat-wagon-drawing';
import { drawLabHrmz } from './asset-lab-hrmz-drawing';
import { drawLabPw4 } from './asset-lab-pw4-drawing';
import { drawLabOmmk } from './asset-lab-ommk-drawing';
import { drawLabP8 } from './asset-lab-p8';
import { drawLabS9 } from './asset-lab-s9';
import { drawLabT161 } from './asset-lab-t161';
import { drawLabG3 } from './asset-lab-g3';
import { drawLabG10l } from './asset-lab-g10l';
import { drawLabExpress } from './asset-lab-express';
import { drawLabPwPost } from './asset-lab-pwpost';
import { drawLabCc } from './asset-lab-cc';
import { drawLabPersonnel } from './asset-lab-personnel';
import { drawLabPw } from './asset-lab-pw';
import { drawLabSml } from './asset-lab-sml';
import { drawLabG81 } from './asset-lab-g81';
import { drawLabT11 } from './asset-lab-t11';
import { drawLabT3 } from './asset-lab-t3';
import { drawLabPw3 } from './asset-lab-pw3';
import { drawLabCompartmentCoach } from './asset-lab-compartment-coach';
import { drawLabOmk } from './asset-lab-omk-drawing';
import { drawLabG10 } from './asset-lab-g10-drawing';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

const DRAW: Record<
  string,
  (view: LabView, asset: LabAsset, state: LabState) => void
> = {
  personnel: drawLabPersonnel,
  expressCoach: drawLabExpress,
  pwpost: drawLabPwPost,
  cc: drawLabCc,
  pw: drawLabPw,
  sml: drawLabSml,
  g81: drawLabG81,
  p8: drawLabP8,
  s9: drawLabS9,
  s36: drawLabS36,
  xviiih: drawLabS36,
  bay55: drawLabS36,
  g34h: drawLabS36,
  p35n: drawLabS36,
  local: drawLocal,
  gt44: drawLabPtl,
  itv: drawLabPtl,
  dii: drawLabPtl,
  r33: drawLabPtl,
  dxi: drawLabPtl,
  ptl: drawLabPtl,
  t18: drawLabT18,
  vib: drawLabT18,
  wt5: drawLabT18,
  vic: drawLabT18,
  t161: drawLabT161,
  g3: drawLabG3,
  p31: drawLabG10l,
  g1: drawLabG10l,
  g2: drawLabG10l,
  g41: drawLabG10l,
  g42: drawLabG10l,
  g43: drawLabG10l,
  g51: drawLabG10l,
  g54: drawLabG10l,
  p1: drawLabG10l,
  p2: drawLabG10l,
  p32: drawLabG10l,
  s1: drawLabG10l,
  s3: drawLabG10l,
  s4: drawLabG10l,
  s6: drawLabG10l,
  s10: drawLabG10l,
  s101: drawLabG10l,
  s102: drawLabG10l,
  p42: drawLabG10l,
  viiiv1: drawLabG10l,
  s2: drawLabG10l,
  s7: drawLabG10l,
  p7: drawLabG10l,
  p10: drawLabG10l,
  p6: drawLabG10l,
  xiih2: drawLabG10l,
  p41: drawLabG10l,
  p41o: drawLabG10l,
  s52o: drawLabG10l,
  s3o: drawLabG10l,
  s52: drawLabG10l,
  s51: drawLabG10l,
  g12: drawLabG10l,
  g10l: drawLabG10l,
  t11: drawLabT11,
  t3: drawLabT3,
  pw3: drawLabPw3,
  coach: drawLabCompartmentCoach,
  omk: drawLabOmk,
  pw4: drawLabPw4,
  hrmz: drawLabHrmz,
  flatWagon: drawLabFlatWagon,
  ssml: drawLabSsml,
  gml: drawLabGml,
  iic13: drawLabIic13,
  pfw: drawLabPfw,
  nm: drawLabNm,
  shortWagon: drawLabShort,
  kessel: drawLabKessel,
  v: drawLabA8,
  ot: drawLabOt,
  bierwagen: drawBeer,
  fischwagen: drawLabFischwagen,
  ommk: drawLabOmmk,
  g10: drawLabG10,
};
export function drawLabVehicle(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  if (
    asset.kind.startsWith('personnel:wartung-') ||
    asset.kind === 'personnel:slagpit' ||
    asset.kind === 'personnel:stage' ||
    asset.kind === 'personnel:sandstation'
  ) {
    drawWorkshop(view, asset, state);
    return true;
  }
  const draw = DRAW[definition(asset.kind).object?.type ?? ''];
  if (!draw) return false;
  draw(view, asset, state);
  return true;
}
