import { drawLabG10End } from './asset-lab-g10-end';
import { labWagonDepth } from './asset-lab-wagon-depth';
import { g10PreviewMotion } from './asset-lab-g10-preview';
import { updateG10Motion } from '../rendering/g10-animation';
import { Container, Graphics } from '../rendering/scene';
import { createG10 } from '../rendering/g10-drawing';
import type { G10Variant } from '../rendering/g10-model';
import { point, transform } from '../rendering/modular/assembly';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
import { restoreNature, retainNature } from './asset-lab-nature-cache';

export function drawLabG10(view: LabView, asset: LabAsset, state: LabState) {
  if (asset.kind.startsWith('g10-end:')) return drawLabG10End(view, asset);
  if (restoreNature(view, asset)) {
    updateG10Motion(
      view.hits.get(asset.id)!.children[1] as Container,
      g10PreviewMotion(asset, state),
    );
    return;
  }
  const car = g10LabCar(view, asset);
  car.label = `vehicle:${asset.kind}:model`;
  car.position.set(asset.x, asset.y);
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  updateG10Motion(car.children[1] as Container, g10PreviewMotion(asset, state));
  retainNature(view, asset, car);
}
function g10LabCar(view: LabView, asset: LabAsset) {
  const car = new Container();
  const entry = definition(asset.kind);
  const side = asset.kind.startsWith('g10-side:');
  const angle = side ? (Math.cos(asset.angle) < 0 ? Math.PI : 0) : asset.angle;
  car.addChild(
    comparisonTrack(angle, side),
    createG10(
      entry.object!.variant as G10Variant,
      view.platformMaterials,
      angle,
      side,
      labWagonDepth(asset.kind),
      entry.vehicle?.().administration,
    ),
  );
  return car;
}
export function comparisonTrack(angle: number, side: boolean, halfLength = 6) {
  const g = new Graphics();
  if (side)
    return g
      .moveTo(-halfLength, 0)
      .lineTo(halfLength, 0)
      .stroke({ color: 0x596153, width: 0.045 });
  for (let x = -halfLength + 0.2; x <= halfLength - 0.2; x += 0.65) {
    const a = transform(point(x, -1.15), point(), angle),
      b = transform(point(x, 1.15), point(), angle);
    g.moveTo(a.x, a.y)
      .lineTo(b.x, b.y)
      .stroke({ color: 0x918871, width: 0.16 });
  }
  for (const y of [-0.7175, 0.7175]) {
    const a = transform(point(-halfLength, y), point(), angle),
      b = transform(point(halfLength, y), point(), angle);
    g.moveTo(a.x, a.y)
      .lineTo(b.x, b.y)
      .stroke({ color: 0x596153, width: 0.065 });
  }
  return g;
}
