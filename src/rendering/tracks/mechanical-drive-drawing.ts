import { Container } from '../scene';
import { ModelLayer } from '../model-layer';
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
  const root = new Container({
    label: `mechanical-drive:${view.open ? 'open' : 'covered'}`,
  });
  const g = new ModelLayer();
  paintMechanicalDrive(g, n, sw, view, materials);
  root.addChild(g);
  return root;
}

export function paintMechanicalDrive(
  g: ModelLayer,
  n: Network,
  sw: Switch,
  view: DriveView,
  materials: MaterialPalette,
) {
  const model = mechanicalDriveModel(n, sw, view.side, view.elapsed, view.open);
  paintAssemblyInOrder(g, placeDriveParts(model, view), materials);
}

export function driveGraphics(drive: Container) {
  const known = drive.children[0];
  if (known instanceof ModelLayer) return known;
  return drive.addChild(new ModelLayer());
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
