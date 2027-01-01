import { COAL_PIVOTS } from '../levels/westhafen/stock-displays';
import { COAL } from './bulk-surface';
import { GRAVEL_PERIOD, barrowLife, gravelRest } from './gravel-life';
import { point, type PlacedPart } from './modular/assembly';

const origin = point(COAL_PIVOTS[0] - 27, -15.65, 0.038 - 0.017);
type Shapes = PlacedPart['shapes'];
const surfaces = new WeakMap<Shapes, Shapes>();
function coal(shapes: Shapes) {
  const known = surfaces.get(shapes);
  if (known) return known;
  const result = shapes.map((s) => ({
    ...s,
    color: COAL.color,
    material: COAL.material,
  }));
  surfaces.set(shapes, result);
  return result;
}
function shift(p: PlacedPart) {
  const { x, y, z } = p.position;
  const loose = /:(bed|spill|destination|shovel:load|dump:\d+)$/.test(p.id);
  return {
    ...p,
    id: p.id.replace('gravel-life:', 'coal-yard:'),
    position: point(origin.x + x, origin.y + y, origin.z + z),
    shapes: loose ? coal(p.shapes) : p.shapes,
  };
}
const parked = gravelRest().map(shift);
export const coalYard = {
  key: 'kohle',
  radius: 10,
  period: GRAVEL_PERIOD,
  center: point(origin.x + 19.5, origin.y - 4.5),
  idle: () => parked,
  moving: (t: number, level: number) =>
    level > 0 ? barrowLife(t % GRAVEL_PERIOD).map(shift) : parked,
};
