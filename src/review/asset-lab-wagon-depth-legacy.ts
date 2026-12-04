import { Container } from 'pixi.js';
import { drawVehicleArtwork } from '../rendering/vehicle-art';
import { labVehicle } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { wagonDepthSetup } from './asset-lab-wagon-depth';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawDepthLegacy(view: LabView, asset: LabAsset) {
  if (!wagonDepthSetup() || !['openLegacy', 'g10Legacy'].includes(asset.kind))
    return false;
  if (restoreNature(view, asset)) return true;
  const art = drawVehicleArtwork(labVehicle(asset.kind), false, view.art);
  if (!art) return false;
  const car = new Container();
  car.addChild(comparisonTrack(asset.angle, false), art);
  car.position.set(asset.x, asset.y);
  car.label = `vehicle:${asset.kind}:art`;
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  retainNature(view, asset, car);
  return true;
}
