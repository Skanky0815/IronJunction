import { Graphics, Container } from '../scene';
import { ModelLayer } from '../model-layer';
import type { MaterialPalette } from '../coal-materials';
import { paintAssemblyInOrder } from '../modular/drawing';
import { placeAssembly, point, project, transform } from '../modular/assembly';
import { wireChannelModel } from './wire-channel-model';
import type { WireChannelKind } from './wire-channel-model';
import { createTrackBedStudy } from './track-bed-study';

export function createWireChannel(
  kind: WireChannelKind,
  yaw: number,
  materials: MaterialPalette,
  length = 4,
) {
  const model = wireChannelModel(kind, length);
  const root = new Container({ label: `wire-channel:${kind}` });
  const wires = new Graphics(),
    hardware = new ModelLayer();
  drawChannelWires(wires, length, model.anchors.inlet.z, yaw);
  const parts = model.parts.map((p) => ({
    ...p,
    origin: transform(p.origin, point(), yaw),
    yaw,
  }));
  paintAssemblyInOrder(
    hardware,
    placeAssembly({ id: 'wire-channel', parts }, {}),
    materials,
  );
  root.addChild(wires, hardware);
  return root;
}

export function createWireUnderpassStudy(
  yaw: number,
  materials: MaterialPalette,
) {
  const channel = createWireChannel('duct', yaw + Math.PI / 2, materials, 6);
  const root = createTrackBedStudy('ballast', yaw, materials, channel);
  root.label = 'wire-channel:underpass-study';
  return root;
}

function drawChannelWires(
  wires: Graphics,
  length: number,
  height: number,
  yaw: number,
) {
  for (const offset of [-0.05, 0.05]) {
    const points = [-length / 2 - 0.45, length / 2 + 0.45].map((x) =>
      project(transform(point(x, offset, height), point(), yaw)),
    );
    wires
      .moveTo(points[0].x, points[0].y)
      .lineTo(points[1].x, points[1].y)
      .stroke({ width: 0.014, color: 0x454e40 });
  }
}
