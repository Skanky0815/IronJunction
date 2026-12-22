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
  lastDoor: number;
  lastSide?: number;
};
const motions = new WeakMap<Container, Moving>();
const isSpokes = (p: PlacedPart) => p.id.includes(':wheel-spokes:');
const isDoor = (p: PlacedPart) =>
  p.id.startsWith('flat:cab-door:') ||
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
    gpu ? parts.filter((p) => !isSpokes(p) && !isDoor(p)) : parts,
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
  motions.set(root, { ...config, ...layers, phase: '', lastDoor: -1 });
}
export function updateFlatWagonMotion(
  root: Container,
  motion: FlatWagonMotion,
) {
  const m = motions.get(root),
    key = `${motion.wheel}/${motion.door}/${motion.doorSide ?? 0}`;
  if (!m || m.phase === key) return false;
  m.phase = key;
  if (m.gpu) {
    for (const w of m.spokes)
      gpuModelOf(w.layer)?.roll(motion.wheel, w.part.position.x, 0.5);
    if (m.lastDoor !== motion.door || m.lastSide !== motion.doorSide)
      paintDoor(m, motion.door, motion.doorSide);
  } else {
    const parts = placedFlatWagon(
      m.variant,
      m.load,
      m.angle,
      motion.door,
      motion.doorSide,
    ).map((p) =>
      isSpokes(p)
        ? { ...p, shapes: p.shapes.map((s) => rollShape(s, motion.wheel)) }
        : p,
    );
    paintOmkLayer(m.body, parts, m.palette, m.side);
  }
  return true;
}
function paintDoor(m: Moving, door: number, doorSide?: number) {
  m.lastSide = doorSide;
  m.lastDoor = door;
  const parts = placedFlatWagon(
    m.variant,
    m.load,
    m.angle,
    door,
    doorSide,
  ).filter(isDoor);
  paintOmkLayer(m.door, parts, m.palette, false);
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
