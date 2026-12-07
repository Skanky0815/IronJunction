import { drawTownAnchors } from './asset-lab-town-anchors';
import { drawGmlAnchors } from './asset-lab-gml-anchors';
import { drawSsmlAnchors } from './asset-lab-ssml-anchors';
import { drawFlatWagonAnchors } from './asset-lab-flat-wagon-anchors';
import { drawHrmzAnchors } from './asset-lab-hrmz-anchors';
import { drawBrakeCabAnchors } from './asset-lab-brake-cab-anchors';
import { drawPw4Anchors } from './asset-lab-pw4-anchors';
import { drawOmmkAnchors } from './asset-lab-ommk-anchors';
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
export function drawModularAnchors(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  const type = definition(asset.kind).object?.type ?? '';
  if (type === 'gml') return drawGmlAnchors(view, asset, state);
  if (type === 'ssml') return drawSsmlAnchors(view, asset, state);
  if (type === 'flatWagon') return drawFlatWagonAnchors(view, asset, state);
  if (type === 'hrmz') return drawHrmzAnchors(view, asset, state);
  if (type === 'pw4') return drawPw4Anchors(view, asset, state);
  if (type === 'ommk') return drawOmmkAnchors(view, asset, state);
  if (type === 'workerHouse') {
    if (asset.id === state.selected) drawWorkerHouseAnchors(view, asset);
    return;
  }
  if (type === 'cc') {
    drawCcAnchors(view, asset, state);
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
