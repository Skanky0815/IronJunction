import { isTenderPreview } from './asset-lab-g10l';
import { drawLocalAnchors } from './asset-lab-local';
import { drawPtlAnchors } from './asset-lab-ptl';
import { drawS36Anchors } from './asset-lab-s36';
import { drawT18Anchors } from './asset-lab-t18';
import { drawBeerAnchors } from './asset-lab-beer';
import { drawT161Anchors } from './asset-lab-t161-anchors';
import { drawShortAnchors } from './asset-lab-short-anchors';
import { drawKesselAnchors } from './asset-lab-kessel';
import { drawNmAnchors } from './asset-lab-nm-drawing';
import { drawTownAnchors } from './asset-lab-town-anchors';
import { drawGmlAnchors } from './asset-lab-gml-anchors';
import { drawIic13Anchors } from './asset-lab-iic13-anchors';
import { drawA8Anchors } from './asset-lab-a8';
import { drawOtAnchors } from './asset-lab-ot';
import { drawFischwagenAnchors } from './asset-lab-fischwagen';
import { drawPfwAnchors } from './asset-lab-pfw-anchors';
import { drawSsmlAnchors } from './asset-lab-ssml-anchors';
import { drawFlatWagonAnchors } from './asset-lab-flat-wagon-anchors';
import { drawHrmzAnchors } from './asset-lab-hrmz-anchors';
import { drawBrakeCabAnchors } from './asset-lab-brake-cab-anchors';
import { drawPw4Anchors } from './asset-lab-pw4-anchors';
import { drawOmmkAnchors } from './asset-lab-ommk-anchors';
import { drawG10lAnchors } from './asset-lab-g10l-anchors';
import { drawP8Anchors } from './asset-lab-p8-anchors';
import { drawWorkerHouseAnchors } from './asset-lab-worker-houses';
import { drawCcAnchors } from './asset-lab-cc-anchors';
import { drawPwAnchors } from './asset-lab-pw-anchors';
import { drawSmlAnchors } from './asset-lab-sml-anchors';
import { drawG81Anchors } from './asset-lab-g81-anchors';
import { drawT11Anchors } from './asset-lab-t11-anchors';
import { drawT3Anchors } from './asset-lab-t3-anchors';
import { drawPw3Anchors } from './asset-lab-pw3-anchors';
import { drawCoachAnchors } from './asset-lab-coach-anchors';
import { drawOmkAnchors } from './asset-lab-omk-anchors';
import { drawG10Anchors } from './asset-lab-g10-anchors';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

const DRAW: Record<string, (view: LabView, asset: LabAsset) => void> = {
  townHouse: drawTownAnchors,
  personnel: drawBrakeCabAnchors,
  expressCoach: drawPwAnchors,
  pwpost: drawPwAnchors,
  pw: drawPwAnchors,
  sml: drawSmlAnchors,
  t11: drawT11Anchors,
  t3: drawT3Anchors,
  pw3: drawPw3Anchors,
  coach: drawCoachAnchors,
  omk: drawOmkAnchors,
  g10: drawG10Anchors,
};
const STATEFUL: Record<
  string,
  (view: LabView, asset: LabAsset, state: LabState) => void
> = {
  s36: drawS36Anchors,
  xviiih: drawS36Anchors,
  bay55: drawS36Anchors,
  g34h: drawS36Anchors,
  p35n: drawS36Anchors,
  local: drawLocalAnchors,
  gt44: drawPtlAnchors,
  itv: drawPtlAnchors,
  dii: drawPtlAnchors,
  r33: drawPtlAnchors,
  dxi: drawPtlAnchors,
  ptl: drawPtlAnchors,
  t18: drawT18Anchors,
  vib: drawT18Anchors,
  wt5: drawT18Anchors,
  vic: drawT18Anchors,
  t161: drawT161Anchors,
  gml: drawGmlAnchors,
  iic13: drawIic13Anchors,
  pfw: drawPfwAnchors,
  nm: drawNmAnchors,
  shortWagon: drawShortAnchors,
  kessel: drawKesselAnchors,
  v: drawA8Anchors,
  ot: drawOtAnchors,
  bierwagen: drawBeerAnchors,
  fischwagen: drawFischwagenAnchors,
  ssml: drawSsmlAnchors,
  flatWagon: drawFlatWagonAnchors,
  hrmz: drawHrmzAnchors,
  pw4: drawPw4Anchors,
  ommk: drawOmmkAnchors,
};
export function drawModularAnchors(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  const type = definition(asset.kind).object?.type ?? '';
  if (STATEFUL[type]) return STATEFUL[type](view, asset, state);
  if (type === 'workerHouse') {
    if (asset.id === state.selected) drawWorkerHouseAnchors(view, asset);
    return;
  }
  if (type === 'cc') {
    drawCcAnchors(view, asset, state);
    return;
  }
  if (type === 's1' || isTenderPreview(type)) {
    if (asset.id === state.selected) drawG10lAnchors(view, asset, state);
    return;
  }
  if (type === 'p8') {
    if (asset.id === state.selected) drawP8Anchors(view, asset, state);
    return;
  }
  if (type === 'g81') {
    if (asset.id === state.selected) drawG81Anchors(view, asset);
    return;
  }
  DRAW[type]?.(view, asset);
}
