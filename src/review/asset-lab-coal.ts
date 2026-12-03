import type { MaterialPalette } from '../rendering/coal-materials';
import type { PlacedPart } from '../rendering/modular/assembly';
import type { CoalFrame } from '../rendering/coal-bunker-state';
import { Graphics } from 'pixi.js';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
import { isRailVehicle, labVehicle } from './asset-lab-catalogue';
import { objectPreview } from './asset-lab-preview-model';
import { coalFillingAnchors } from '../shared/coal-service-anchors';
import { coalTimeline } from '../rendering/coal-bunker-state';
import { coalBunkerParts } from '../rendering/coal-bunker-model';
import { paintAssemblyParts as paintCraneParts } from '../rendering/modular/drawing';
import {
  assemblyAnchor,
  project,
  transform,
  point,
} from '../rendering/modular/assembly';
const phases = {
  rest: 'Ruhelage',
  load: 'Hunt füllen',
  lift: 'Heben',
  swing: 'Ausschwenken',
  lower: 'Absenken',
  pour: 'Kohle übergeben',
  return: 'Zurückführen',
  empty: 'Kohlenbansen leer',
  unreachable: 'Kein erreichbarer Kohlefüllpunkt',
};
export function labCoalFrame(a: LabAsset, state: LabState) {
  const preview = objectPreview(state, a);
  const anchors = state.assets
    .filter((v) => isRailVehicle(v.kind))
    .flatMap((v) => coalFillingAnchors(labVehicle(v.kind).model, v));
  const anchor = anchors.sort(
    (x, y) =>
      Math.hypot(x.position.x - a.x, x.position.y - a.y) -
      Math.hypot(y.position.x - a.x, y.position.y - a.y),
  )[0];
  const fill =
    preview.value === 'empty' ? 0 : preview.value === 'half' ? 0.5 : 1;
  const target = anchor
    ? transform(
        point(
          anchor.position.x - a.x,
          anchor.position.y - a.y,
          anchor.position.z,
        ),
        point(),
        -a.angle,
      )
    : null;
  return { frame: coalTimeline(preview.elapsed, target, fill), fill };
}
export function coalPreviewStatus(a: LabAsset, state: LabState) {
  const { frame, fill } = labCoalFrame(a, state);
  return `${a.id}: ${phases[frame.phase]} · Vorratsvorschau ${fill * 100} % · ein Hunt-Zyklus, kein Lokdienst`;
}
export function drawLabCoal(view: LabView, a: LabAsset, state: LabState) {
  const { frame, fill } = labCoalFrame(a, state);
  const parts = coalBunkerParts(frame, fill).map((p) => ({
    ...p,
    position: transform(p.position, point(), a.angle),
    angle: p.angle + a.angle,
  }));
  const base = new Graphics(),
    head = new Graphics(),
    marks = new Graphics();
  const overhead = ['jib', 'rope', 'hunt'];
  paintCoalParts(
    base,
    parts.filter((p) => !overhead.includes(p.id)),
    view.coalMaterials,
  );
  paintCoalParts(
    head,
    parts.filter((p) => overhead.includes(p.id)),
    view.coalMaterials,
  );
  coalDetails(head, marks, parts, frame, a.angle, state.anchors);
  for (const g of [base, head, marks]) g.position.set(a.x, a.y);
  view.below.addChild(base);
  view.above.addChild(head);
  view.marks.addChild(marks);
  view.hits.set(a.id, base);
}

function coalDetails(
  head: Graphics,
  marks: Graphics,
  parts: PlacedPart[],
  frame: CoalFrame,
  angle: number,
  anchors: boolean,
) {
  const target = frame.target ? transform(frame.target, point(), angle) : null;
  const outlet = assemblyAnchor(parts, 'hunt', 'outlet');
  if (frame.pouring && outlet && target) {
    const p = project(outlet),
      q = project({ ...outlet, z: target.z });
    head
      .moveTo(p.x, p.y)
      .lineTo(q.x, q.y)
      .stroke({ color: 0x30362e, width: 0.14 });
  }
  if (anchors && target) {
    const q = project(target);
    marks.circle(q.x, q.y, 0.15).stroke({ color: 0xc99742, width: 0.04 });
    if (outlet) {
      const p = project(outlet);
      marks.circle(p.x, p.y, 0.1).stroke({ color: 0x4f8190, width: 0.03 });
    }
  }
}

function paintCoalParts(
  g: Graphics,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  paintCraneParts(g, parts, true, materials, true);
}
