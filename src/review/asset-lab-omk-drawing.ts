import { saxA1Keys } from '../shared/saxon-a1';
import { labMark } from './asset-lab-wagon-marks';
import { omkCurveSetup, omkCurveTrack } from './asset-lab-omk-curve';
import { labWagonDepth } from './asset-lab-wagon-depth';
import { Container } from '../rendering/scene';
import { createOmk } from '../rendering/omk-drawing';
import { updateOmkMotion } from '../rendering/omk-motion';
import type { OmkVariant } from '../rendering/omk-geometry';
import { definition } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { omkPreviewMotion } from './asset-lab-omk-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawLabOmk(view: LabView, asset: LabAsset, state: LabState) {
  if (restoreNature(view, asset)) {
    updateOmkMotion(
      view.hits.get(asset.id)!.children[1] as Container,
      omkPreviewMotion(asset, state),
    );
    return;
  }
  const car = createLabOmk(view, asset);
  car.label = `vehicle:${asset.kind}:model`;
  car.position.set(asset.x, asset.y);
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  updateOmkMotion(car.children[1] as Container, omkPreviewMotion(asset, state));
  retainNature(view, asset, car);
}

function createLabOmk(view: LabView, asset: LabAsset) {
  const car = new Container(),
    side = asset.kind.startsWith('omk-side:');
  const sax =
    asset.kind.startsWith('saxa1:') ||
    saxA1Keys.includes(asset.kind.split(':')[1])
      ? definition(asset.kind).vehicle?.()
      : undefined;
  const angle = side ? (Math.cos(asset.angle) < 0 ? Math.PI : 0) : asset.angle;
  car.addChild(
    omkCurveSetup() && /^W\d+$/.test(asset.id)
      ? omkCurveTrack(asset)
      : comparisonTrack(angle, side),
    createOmk(
      definition(asset.kind).object!.variant as OmkVariant,
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
      1,
      labWagonDepth(asset.kind),
      sax?.administration ?? labMark(asset.kind),
      sax?.number,
    ),
  );
  return car;
}
