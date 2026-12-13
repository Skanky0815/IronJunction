import { Container, Graphics, Text } from '../rendering/scene';
import { point, project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { brakeCabMount } from '../rendering/brake-cab-interior';
import { placedShort, shortAnchors } from '../rendering/short-wagon';
import { definition, labVehicle } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

const names: Record<string, string> = {
  coupling: 'Kupplung',
  couplingTrigger: 'Kuppelpunkt',
  tail: 'Zugschluss',
  shunter: 'Rangierer',
  axle: 'Achse',
  buffer: 'Puffer',
  wheel: 'Rad',
  hinge: 'Türband',
  cargo: 'Ladung',
  load: 'Ladeende',
  door: 'Tür',
  lid: 'Deckel',
  trunnion: 'Stirnwand',
};
type Mark = { x: number; y: number; name: string };

function points(a: LabAsset) {
  const v = labVehicle(a.kind);
  const anchors = shortAnchors(v);
  const mount = v.brakeCab && brakeCabMount(placedShort(v));
  if (mount) {
    anchors.Bremserstand = mount.position;
    anchors.Handbremse = mount.control;
    anchors.Blickhöhe = mount.eye;
  }
  return anchors;
}

function markers(a: LabAsset) {
  const side = definition(a.kind).object?.variant === 'side';
  const projection = side ? g10SideProject : project;
  const marks = new Map<string, Mark>();
  for (const [id, at] of Object.entries(points(a))) {
    const { x, y } = projection(transform(at, point(), a.angle));
    const key = x.toFixed(3) + '/' + y.toFixed(3);
    const name = id.startsWith('tail:round:')
      ? 'Schlussscheibe'
      : (names[id.split(':')[0]] ?? id);
    const existing = marks.get(key);
    if (!existing) marks.set(key, { x, y, name });
    else if (!existing.name.split(' / ').includes(name))
      existing.name += ' / ' + name;
  }
  return [...marks.values()];
}

function caption(
  layer: Container,
  lines: Graphics,
  p: Mark,
  x: number,
  y: number,
) {
  const label = new Text({
    text: p.name,
    style: { fontFamily: 'Arial', fontSize: 12, fill: 0x493519 },
  });
  label.anchor.set(0.5);
  label.scale.set(Math.min(0.019, 1.52 / label.width));
  label.position.set(x, y);
  lines
    .moveTo(p.x, p.y)
    .lineTo(x, y)
    .stroke({ color: 0xb88938, width: 0.018, alpha: 0.76 });
  lines
    .circle(p.x, p.y, 0.048)
    .fill(0xffcd6c)
    .stroke({ color: 0x604829, width: 0.015 });
  layer.addChild(label);
}

function row(layer: Container, lines: Graphics, marks: Mark[], y: number) {
  const sorted = marks.sort((a, b) => a.x - b.x || a.y - b.y);
  const columns = Math.min(5, sorted.length);
  for (const [i, p] of sorted.entries()) {
    const column = Math.floor((i * columns) / sorted.length);
    const x = (column - (columns - 1) / 2) * 1.66;
    const index = i - Math.ceil((column * sorted.length) / columns);
    caption(layer, lines, p, x, y + index * 0.32);
  }
}

export function drawShortAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  const layer = view.marks.addChild(new Container());
  layer.position.set(a.x, a.y);
  const lines = layer.addChild(new Graphics());
  const marks = markers(a);
  const top = Math.min(...marks.map((p) => p.y));
  const bottom = Math.max(...marks.map((p) => p.y));
  const middle = top + (bottom - top) * 0.6;
  const upper = marks.filter((p) => p.y < middle);
  row(layer, lines, upper, top - 0.42 - 0.32 * Math.ceil(upper.length / 5));
  row(
    layer,
    lines,
    marks.filter((p) => p.y >= middle),
    bottom + 0.38,
  );
}
