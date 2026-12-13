import { Container, Graphics, Text } from '../rendering/scene';
import { point, transform } from '../rendering/modular/assembly';
import { labT11View, t11Setup } from './asset-lab-t11';
import { t11PreviewMotion } from './asset-lab-t11-preview';
import { t11RodNames } from './asset-lab-t11-rod-names';
import type { T11RodName } from './asset-lab-t11-rod-names';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
const COLORS = [
  0x995137, 0x80562b, 0x286882, 0x5c548f, 0x8c4c6b, 0x637233, 0x346d5b,
  0x8b6422, 0x53646d, 0x53646d, 0x3c617b,
];
let enabled = true;
export function attachT11MotionLabels(update: () => void) {
  if (!t11Setup()) return;
  const label = document.createElement('label'),
    input = document.createElement('input');
  input.type = 'checkbox';
  input.id = 't11-rod-names';
  input.checked = enabled;
  input.onchange = () => {
    enabled = input.checked;
    update();
  };
  label.append(input, ' Gestänge beschriften (Seitenansicht)');
  document.querySelector('#anchors')!.closest('label')!.after(label);
}
export function drawT11MotionLabels(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  if (
    !enabled ||
    asset.id !== state.selected ||
    !['t11-model:side', 't11-model:chassis'].includes(asset.kind)
  )
    return;
  const { angle } = labT11View(asset),
    side = Math.cos(angle) >= 0 ? 1 : -1,
    rotation = t11PreviewMotion(asset, state).rotation,
    layer = new Container();
  layer.position.set(asset.x, asset.y);
  t11RodNames(side, rotation).forEach((rod, i) =>
    addLabel(layer, rod, i, angle),
  );
  const note = makeText(
    'Heusinger-Steuerung · grafisch vereinfachte Kinematik',
    0x52614e,
  );
  note.position.set(-5.3, 3.08);
  layer.addChild(note);
  view.marks.addChild(layer);
}
function addLabel(layer: Container, rod: T11RodName, i: number, angle: number) {
  const project = (p: typeof rod.from) => {
    const q = transform(point(p.x, p.y, p.z), point(), angle);
    return { x: q.x, y: -q.z };
  };
  const a = project(rod.from),
    b = project(rod.to),
    color = COLORS[i % COLORS.length],
    x = i < 7 ? -5.3 : 0.3,
    y = 0.55 + (i % 7) * 0.34,
    target = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    g = new Graphics();
  g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ color, width: 0.045 });
  g.moveTo(target.x, target.y)
    .lineTo(target.x, 0.12 + i * 0.025)
    .lineTo(x + 0.12, y - 0.04)
    .stroke({ color, width: 0.015, alpha: 0.75 });
  g.circle(target.x, target.y, 0.04).fill(color);
  const text = makeText(`${rod.id} · ${rod.name}`, color);
  text.position.set(x, y);
  layer.addChild(g, text);
}
function makeText(text: string, fill: number) {
  const label = new Text({
    text,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 24,
      fill,
      fontWeight: 'bold',
      stroke: { color: 0xdce1d2, width: 3 },
    },
  });
  label.scale.set(0.01);
  return label;
}
