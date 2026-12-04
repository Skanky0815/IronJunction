import { facesCamera } from './gpu/gpu-routing';
import type { Part, PlacedPart } from './modular/assembly';

const isOpening = (p: PlacedPart) =>
  p.id === 'hut-door' || p.id.startsWith('hut-window-');
const isRoof = (p: PlacedPart) =>
  ['hut-roof', 'hut-chimney', 'hut-gutters'].includes(p.id);

export function platformPaintLayers(parts: PlacedPart[]): PlacedPart[][] {
  if (parts.some((p) => ['deck', 'deck-access', 'ramp'].includes(p.id)))
    return deckLayers(parts);
  if (!parts.some((p) => p.id === 'hut')) return [parts];
  return [
    parts.filter((p) => !isOpening(p) && !isRoof(p)),
    parts.filter((p) => isOpening(p) && facesCamera(p.angle)),
    parts.filter(isRoof),
  ];
}

function deckLayers(parts: PlacedPart[]): PlacedPart[][] {
  return [0, 1, 2].map((layer) =>
    parts.map((p) => ({
      ...p,
      shapes: p.shapes.filter((s) => edgeLayer(s, p.angle) === layer),
    })),
  );
}
function edgeLayer(shape: Part['shapes'][number], angle: number) {
  if (
    shape.material !== 'platformWeatheredWood' &&
    shape.material !== 'platformIron'
  )
    return 1;
  const y =
    shape.kind === 'surface'
      ? shape.points.reduce((sum, p) => sum + p.y, 0) / shape.points.length
      : shape.from.y + (shape.kind === 'box' ? shape.size.y / 2 : 0);
  return y * Math.cos(angle) < 0 ? 0 : 2;
}
