import { CARGO_DOOR_SECONDS } from '../simulation/cargo-doors';
import { variantHash } from '../simulation/vehicle-variants';
import type { CargoOrder } from '../shared/economy-types';
import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import type { Vehicle } from '../shared/types';
import { point, type Part, type Vec3 } from './modular/assembly';
import { flatWagonPart, type FlatWagonSpec } from './flat-wagon-spec';
import { surface, tube } from './platform-primitives';

type Work = Pick<CargoOrder, 'operation' | 'remaining' | 'duration'>;

export function hasBay309Cover(model: string, number?: string) {
  return (
    (model === FLAT_WAGON_VARIANTS.bay309.model ||
      model === FLAT_WAGON_VARIANTS['bay309-cab'].model) &&
    !!number &&
    variantHash(number, 0, 'wagendecke') < 0.5
  );
}
export function coverPosition(order: Work) {
  const seconds =
    order.operation === 'load'
      ? order.remaining
      : order.duration - order.remaining;
  const t = Math.max(0, Math.min(1, seconds / CARGO_DOOR_SECONDS));
  return 1 - t * t * (3 - 2 * t);
}
export function wagonCover(
  v: Pick<Vehicle, 'model' | 'number' | 'load' | 'id'>,
  orders: CargoOrder[],
) {
  if (!hasBay309Cover(v.model, v.number)) return undefined;
  const order = orders.find(
    (o) => o.vehicleId === v.id && o.phase === 'working',
  );
  return order ? coverPosition(order) : v.load > 0 ? 1 : 0;
}
const count = 16;
const canvas = [0x887f63, 0x948a6d, 0x8e8569, 0x807961];
const hem = 0x5e5742;
function section(x: number, i: number, d: number, spread: number) {
  const fold = i % 2 ? 1 : 0;
  const wave = fold * (0.128 - 0.105 * spread);
  const sway = 0.013 * Math.sin(i * 2.7 + d);
  return [
    point(x, 0, 3.126 + wave),
    point(x, d * 0.105, 3.12 + wave),
    point(x, d * 0.709, 2.727 + wave + sway),
    point(x, d * (1.345 + wave * 0.3), 2.347 + wave),
    point(x, d * (1.354 + wave * 0.4), 2.139 + sway + wave * 0.85),
  ];
}
function panel(a: Vec3[], b: Vec3[], i: number, d: number) {
  const faces: Part['shapes'] = [];
  for (let j = 0; j < 4; j++) {
    const corners = [a[j], b[j], b[j + 1], a[j + 1]];
    faces.push(
      surface(
        d > 0 ? corners : corners.reverse(),
        j === 3 ? 0x786f55 : canvas[i % 4],
        'coachPaint',
      ),
    );
  }
  faces.push(tube(a[4], b[4], 0.014, hem));
  if (i % 4 === 0)
    for (let j = 0; j < 4; j++) faces.push(tube(a[j], a[j + 1], 0.011, hem));
  return faces;
}
function cloth(s: FlatWagonSpec, d: number, spread: number) {
  const shapes: Part['shapes'] = [];
  const left = -s.halfDeck - 0.055;
  const span = 0.59 + spread * (2 * s.halfDeck + 0.11 - 0.59);
  const at = (i: number) => section(left + (span * i) / count, i, d, spread);
  for (let i = 0; i < count; i++) shapes.push(...panel(at(i), at(i + 1), i, d));
  const last = at(count);
  for (let j = 0; j < 4; j++)
    shapes.push(tube(last[j], last[j + 1], 0.016, hem));
  if (spread === 1)
    for (const e of [-1, 1]) {
      const top = at(e === 1 ? count : 0)[4];
      shapes.push(
        tube(
          top,
          point(e * (s.halfDeck - 0.06), d * 1.325, 1.28),
          0.012,
          0x60533e,
        ),
      );
    }
  return shapes;
}
export function bay309Cover(s: FlatWagonSpec, spread: number) {
  return flatWagonPart(
    'bay309:cover',
    [-1, 1].flatMap((d) => cloth(s, d, spread)),
    point(-s.bodyShift),
  );
}
