import { prototypeVehicle } from './asset-lab-g10';
import { Container } from '../rendering/scene';
import { placedG10Parts } from '../rendering/g10-model';
import { omkLayer, omkPalette } from '../rendering/omk-paint';
import { comparisonTrack } from './asset-lab-g10-drawing';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';
import type { Definition } from './asset-lab-catalogue';

export function g10EndCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    ['front', 'rear'].map((end) => [
      'g10-end:' + end,
      {
        label: 'G10 · Bremserhaus · ' + (end === 'front' ? 'vorn' : 'hinten'),
        prefix: 'GE',
        category: 'vehicle',
        object: { type: 'g10', variant: 'closed' },
        vehicle: () => prototypeVehicle(true),
      },
    ]),
  );
}

export function drawLabG10End(view: LabView, asset: LabAsset) {
  const angle =
    ((asset.kind.endsWith('front') ? 1 : -1) * Math.PI) / 2 + asset.angle;
  const car = new Container({ label: 'vehicle:g10:end-comparison' });
  car.addChild(
    comparisonTrack(0, true, 1.7),
    omkLayer(
      placedG10Parts('closed', angle, 1),
      omkPalette(view.platformMaterials),
      true,
    ),
  );
  car.position.set(asset.x, asset.y);
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
}
