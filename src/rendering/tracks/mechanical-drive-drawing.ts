import { Container, Graphics } from 'pixi.js';
import type { Network, Switch } from '../../shared/types';
import type { MaterialPalette } from '../coal-materials';
import { point, transform, placeAssembly } from '../modular/assembly';
import type { Vec3 } from '../modular/assembly';
import { paintAssemblyInOrder } from '../modular/drawing';
import type { StretcherSide } from './stretcher-model';
import { mechanicalDriveModel } from './mechanical-drive-model';

export type DriveView = {
  yaw: number;
  pivot: Vec3;
  side: StretcherSide;
  elapsed: number | null;
  open?: boolean;
};

export function createMechanicalDrive(
  n: Network,
  sw: Switch,
  view: DriveView,
  materials: MaterialPalette,
) {
  const model = mechanicalDriveModel(n, sw, view.side, view.elapsed, view.open);
  const placed = placeDriveParts(model, view);
  const root = new Container({
    label: `mechanical-drive:${view.open ? 'open' : 'covered'}`,
  });
  const g = new Graphics();
  paintAssemblyInOrder(g, placed, materials);
  root.addChild(g);
  return root;
}

export function placeDriveParts(
  model: Pick<
    ReturnType<typeof mechanicalDriveModel>,
    'origin' | 'yaw' | 'parts'
  >,
  view: DriveView,
) {
  const origin = transform(
    point(
      model.origin.x - view.pivot.x,
      model.origin.y - view.pivot.y,
      model.origin.z,
    ),
    point(),
    view.yaw,
  );
  const parts = [
    { id: 'mechanical-drive', origin, yaw: model.yaw + view.yaw, shapes: [] },
    ...model.parts.map((part) => ({
      ...part,
      parent: part.parent ?? 'mechanical-drive',
    })),
  ];
  return placeAssembly({ id: 'mechanical-drive', parts }, {});
}
