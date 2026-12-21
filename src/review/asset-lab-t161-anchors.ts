import { Container, Graphics, Text } from '../rendering/scene';
import { placedT161Parts } from '../rendering/t161-model';
import {
  assemblyAnchor,
  project,
  type PlacedPart,
} from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { labT161View, rotationFor } from './asset-lab-t161';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawT161Anchors(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  if (state.selected && state.selected !== asset.id) return;
  const { side, angle } = labT161View(asset);
  const parts = placedT161Parts(
    angle,
    asset.kind.endsWith(':chassis'),
    rotationFor(state, asset),
  );
  drawEngineAnchors(view, asset, state, parts, side);
}
export function drawEngineAnchors(
  view: LabView,
  asset: LabAsset,
  state: LabState,
  parts: PlacedPart[],
  side: boolean,
) {
  const layer = new Container(),
    marks = new Graphics();
  layer.position.set(asset.x, asset.y);
  layer.addChild(marks);
  const labels: { x: number; y: number }[] = [];
  const scale = 1 / state.zoom;
  for (const id of Object.keys(parts[0].anchors!)) {
    const p = assemblyAnchor(parts, parts[0].id, id)!;
    if (side && p.y < -0.001) continue;
    const q = (side ? g10SideProject : project)(p);
    marks
      .circle(q.x, q.y, 2.4 * scale)
      .fill(0xffcc58)
      .stroke({ color: 0x493417, width: scale });
    if (state.selected === asset.id) addLabel(layer, labels, q, id, scale);
  }
  view.marks.addChild(layer);
}
type Location = { x: number; y: number };
function addLabel(
  layer: Container,
  labels: Location[],
  q: Location,
  id: string,
  scale: number,
) {
  if (
    labels.some(
      (l) =>
        Math.abs(l.x - q.x) < 110 * scale && Math.abs(l.y - q.y) < 15 * scale,
    )
  )
    return;
  const label = new Text({
    text: id,
    style: {
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0xffe6aa,
      stroke: { color: 0x25231e, width: 3 },
    },
  });
  label.scale.set(scale);
  label.position.set(q.x + 4 * scale, q.y - 13 * scale);
  layer.addChild(label);
  labels.push(q);
}
