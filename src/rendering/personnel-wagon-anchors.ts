import { assemblyAnchor } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import type { Vehicle } from '../shared/types';
import { modeledWagon, vehicleEntry } from './vehicle-catalog';
const anchors = new Map<string, { front: Vec3 | null; rear: Vec3 | null }>();
export function wagonPersonnelAnchor(v: Vehicle, end: 1 | -1) {
  const key = `${v.model}/${v.length}/${v.brakeCab}`;
  let pair = anchors.get(key);
  if (!pair) {
    const model = modeledWagon(v);
    if (!model) return null;
    pair = {
      front: personnelAnchor(model, 1),
      rear: personnelAnchor(model, -1),
    };
    if (anchors.size >= 32) anchors.delete(anchors.keys().next().value!);
    anchors.set(key, pair);
  }
  const stand = end > 0 ? pair.front : pair.rear;
  return stand ? { ...stand } : null;
}
function personnelAnchor(
  model: NonNullable<ReturnType<typeof modeledWagon>>,
  end: 1 | -1,
) {
  const { parts, anchors } = model;
  return assemblyAnchor(parts, parts[0].id, anchors.shunter(end));
}

export function hasWagonPersonnel(v: Vehicle) {
  return !!vehicleEntry(v)?.anchors;
}
