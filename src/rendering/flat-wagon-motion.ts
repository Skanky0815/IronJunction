import { removablePanel } from './el-oqr';
import { type Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { point, type PlacedPart, type Vec3 } from './modular/assembly';
import { gpuActive, gpuModelOf } from './gpu/gpu-routing';
import { omkLayer, paintOmkLayer } from './omk-paint';
import { placedFlatWagon } from './flat-wagon-model';
import type { FlatWagonVariant, FlatWagonLoad } from './flat-wagon-spec';
export type FlatWagonMotion = {
  wheel: number;
  door: number;
  doorSide?: number;
  cover?: number;
};
type Moving = {
  phase: string;
  gpu: boolean;
  angle: number;
  side: boolean;
  variant: FlatWagonVariant;
  load: FlatWagonLoad;
  palette: MaterialPalette;
  body: ModelLayer;
  door: ModelLayer;
  spokes: { part: PlacedPart; layer: ModelLayer }[];
  lastAttachments: string;
};
const motions = new WeakMap<Container, Moving>();
const isSpokes = (p: PlacedPart) => p.id.includes(':wheel-spokes:');
const isAttachment = (p: PlacedPart) =>
  removablePanel(p) ||
  p.id === 'flat:bay309:cover' ||
  p.id.startsWith('flat:cab-door:') ||
  p.id.startsWith('flat:bay309:door:') ||
  p.id.startsWith('flat:mffe:door:') ||
  p.id.startsWith('flat:349:door:') ||
  p.id.startsWith('flat:447:door:') ||
  p.id.startsWith('flat:seg:door:') ||
  p.id.startsWith('flat:bay301:door:') ||
  p.id.startsWith('flat:bay313:door:') ||
  p.id.startsWith('flat:bay310:door:');
export function addFlatWagonMotion(
  root: Container,
  variant: FlatWagonVariant,
  load: FlatWagonLoad,
  palette: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const gpu = gpuActive() && !side,
    parts = placedFlatWagon(variant, load, angle);
  const body = omkLayer(
    gpu ? parts.filter((p) => !isSpokes(p) && !isAttachment(p)) : parts,
    palette,
    side,
  );
  const door = new ModelLayer();
  const spokes = gpu
    ? parts
        .filter(isSpokes)
        .map((part) => ({ part, layer: omkLayer([part], palette, false) }))
    : [];
  if (!gpu) body.cacheAsTexture(false);
  root.addChild(body, door, ...spokes.map((w) => w.layer));
  const config = { variant, load, palette, angle, side };
  register(root, config, { gpu, body, door, spokes });
  updateFlatWagonMotion(root, { wheel: 0, door: 0 });
}
function register(
  root: Container,
  config: Pick<Moving, 'variant' | 'load' | 'palette' | 'angle' | 'side'>,
  layers: Pick<Moving, 'gpu' | 'body' | 'door' | 'spokes'>,
) {
  motions.set(root, { ...config, ...layers, phase: '', lastAttachments: '' });
}
function motionKey(m: FlatWagonMotion) {
  return [m.door, m.doorSide ?? 0, m.cover].join('/');
}
export function updateFlatWagonMotion(
  root: Container,
  motion: FlatWagonMotion,
) {
  const m = motions.get(root);
  const attachments = motionKey(motion);
  const key = motion.wheel + '/' + attachments;
  if (!m || m.phase === key) return false;
  m.phase = key;
  if (m.gpu) {
    updateAttachments(m, motion, attachments);
  } else {
    const parts = withAttachments(m, motion).map((p) =>
      isSpokes(p)
        ? { ...p, shapes: p.shapes.map((s) => rollShape(s, motion.wheel)) }
        : p,
    );
    paintOmkLayer(m.body, parts, m.palette, m.side);
  }
  return true;
}
function updateAttachments(
  m: Moving,
  motion: FlatWagonMotion,
  attachments: string,
) {
  for (const w of m.spokes)
    gpuModelOf(w.layer)?.roll(motion.wheel, w.part.position.x, 0.5);
  if (m.lastAttachments !== attachments) {
    m.lastAttachments = attachments;
    paintOmkLayer(
      m.door,
      withAttachments(m, motion).filter(isAttachment),
      m.palette,
      false,
    );
  }
}
function withAttachments(m: Moving, motion: FlatWagonMotion) {
  return placedFlatWagon(
    m.variant,
    m.load,
    m.angle,
    motion.door,
    motion.doorSide,
    motion.cover,
  );
}
function rollShape(
  s: PlacedPart['shapes'][number],
  phase: number,
): PlacedPart['shapes'][number] {
  if (s.kind === 'tube')
    return { ...s, from: roll(s.from, phase), to: roll(s.to, phase) };
  if (s.kind === 'surface')
    return { ...s, points: s.points.map((p) => roll(p, phase)) };
  return s;
}
function roll(p: Vec3, phase: number) {
  const c = Math.cos(phase),
    s = Math.sin(phase),
    z = p.z - 0.5;
  return point(p.x * c - z * s, p.y, 0.5 + p.x * s + z * c);
}
