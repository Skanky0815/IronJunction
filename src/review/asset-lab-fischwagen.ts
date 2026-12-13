import type { Vec3 } from '../rendering/modular/assembly';
import { Container, Graphics, Text } from '../rendering/scene';
import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import {
  placedFischwagen,
  fischwagenAnchors,
} from '../rendering/fischwagen-model';
import { point, project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { omkLayer } from '../rendering/omk-paint';
import { fischwagenPalette } from '../rendering/world-view-fischwagen';
import { definition } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

function appearance(a: LabAsset) {
  const view = definition(a.kind).object?.variant;
  return {
    side: ['side', 'hatches', 'otherHatches'].includes(view ?? ''),
    hatches: view === 'hatches' ? 1 : view === 'otherHatches' ? -1 : 0,
  };
}

export function drawLabFischwagen(view: LabView, a: LabAsset) {
  if (restoreNature(view, a)) return;
  const { side, hatches } = appearance(a);
  const object = new Container({ label: 'vehicle:fischwagen' });
  object.position.set(a.x, a.y);
  object.addChild(comparisonTrack(a.angle, side, G.length / 2 + 1));
  object.addChild(
    omkLayer(
      placedFischwagen(a.angle, hatches),
      fischwagenPalette({ ...view.coalMaterials, ...view.platformMaterials }),
      side,
    ),
  );
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}

export function drawFischwagenAnchors(
  view: LabView,
  a: LabAsset,
  state: LabState,
) {
  if (state.selected !== a.id) return;
  drawWagonPoints(view, a, fischwagenAnchors(), appearance(a).side);
}

export function drawWagonPoints(
  view: LabView,
  a: LabAsset,
  anchors: Record<string, Vec3>,
  side: boolean,
) {
  const layer = new Container();
  const projection = side ? g10SideProject : project;
  layer.position.set(a.x, a.y);
  for (const [id, at] of Object.entries(anchors)) {
    const p = projection(transform(at, point(), a.angle));
    const text = new Text({
      text: id,
      style: { fontFamily: 'Arial', fontSize: 11, fill: 0xb88938 },
    });
    text.position.set(p.x + 0.08, p.y - 0.22);
    text.scale.set(0.022);
    layer.addChild(
      new Graphics()
        .circle(p.x, p.y, 0.05)
        .stroke({ color: 0xb88938, width: 0.025 }),
      text,
    );
  }
  view.marks.addChild(layer);
}
