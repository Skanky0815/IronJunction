import { Graphics, Container } from '../scene';
import { ModelLayer } from '../model-layer';
import type { Network, Switch } from '../../shared/types';
import type { MaterialPalette } from '../coal-materials';
import { project, transform } from '../modular/assembly';
import { paintAssemblyInOrder } from '../modular/drawing';
import { mechanicalDriveModel } from './mechanical-drive-model';
import { placeDriveParts } from './mechanical-drive-drawing';
import type { DriveView } from './mechanical-drive-drawing';
import { tongueTravel } from './tongue-motion';
import { wireKit } from './wire-transmission-kit';
import type { WireKit } from './wire-transmission-kit';
import type { WireRun } from './wire-transmission-model';
import type { PlacedPart } from '../modular/assembly';

export function createWireTransmission(
  n: Network,
  sw: Switch,
  view: DriveView,
  materials: MaterialPalette,
  kind: WireKit = 'route',
) {
  const model = mechanicalDriveModel(n, sw, view.side, view.elapsed);
  const kit = wireKit(kind, tongueTravel(sw, view.elapsed));
  const parts = placeDriveParts({ ...model, parts: kit.parts }, view);
  const hardware = new ModelLayer(),
    wires = new Graphics(),
    cover = new ModelLayer();
  paintAssemblyInOrder(
    hardware,
    parts.filter((p) => !p.id.endsWith('-cover')),
    materials,
  );
  drawWires(wires, kit.runs, parts[0]);
  paintAssemblyInOrder(
    cover,
    parts.filter((p) => p.id.endsWith('-cover')),
    materials,
  );
  const root = new Container({ label: `wire-transmission:${kind}` });
  root.addChild(hardware, wires, cover);
  return root;
}

function drawWires(g: Graphics, runs: WireRun[], frame: PlacedPart) {
  for (const run of runs) {
    const points = run.points.map((p) =>
      project(transform(p, frame.position, frame.angle)),
    );
    for (const [width, color] of [
      [0.018, 0x333b32],
      [0.008, 0x999987],
    ]) {
      g.moveTo(points[0].x, points[0].y);
      for (const p of points.slice(1)) g.lineTo(p.x, p.y);
      g.stroke({ width, color, cap: 'round', join: 'round' });
    }
  }
}
