import { G10L as g } from '../shared/g10l-geometry';
import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { g10lAnchors } from './g10l-anchors';
import { g10lFrame, g10lBody, shiftedPart } from './g10l-frame';
import { locoShuntingSteps } from './loco-shunting-steps';
import { t161Gear } from './t161-gear';
import { lamp } from './g81-details';
import { g81Tender } from './g81-tender';
import { tenderWheels } from './g81-frame';
import { G81 } from './g81-spec';
import { g81WaterHatch } from './g81-water-hatch';
import { sandCover, sandHinge } from './g10l-equipment';
import { turned } from './s9-hatches';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';

const gear = {
  axles: g.axles.map((x) => x - 3),
  radius: g.radius,
  stroke: 0.66,
  valveGear: { top: 0.1, bottom: 0.68, returnFraction: 0.76 },
};
const sand = sandCover();
const water = g81WaterHatch().find((p) => p.id === 'g81:water-lid')!;
const open = Math.PI * 0.48;
function hatches(m: G3Motion, variant: G3Variant) {
  const parts: Part[] = [];
  if (variant !== 'tender')
    parts.push(turned(sand, sandHinge, (m.sand ?? 0) * open, 'x'));
  if (variant !== 'engine')
    parts.push(
      turned(water, point(0.28, 0, 0.04), -(m.water ?? 0) * open, 'y'),
    );
  return parts;
}
export const isG10lMovingPart = ({ id }: { id: string }) =>
  /:(spokes|counterweight|water-lid|sand-lid)$|:(cranks|coupling-rods|connecting-rod|valve):/.test(
    id,
  );

function components(variant: G3Variant, m: G3Motion, moving: boolean) {
  const chassis = variant === 'chassis';
  const engine =
    variant === 'tender'
      ? []
      : t161Gear(m.rotation, gear, moving).map((p) => shiftedPart(p, 3));
  const tender =
    variant === 'engine'
      ? []
      : tenderWheels((m.rotation * g.radius) / G81.radius, !moving);
  const parts: Part[] = [
    ...engine,
    ...tender,
    ...(chassis ? [] : hatches(m, variant)),
  ];
  if (moving) return parts;
  parts.push(
    ...g10lFrame(),
    ...locoShuntingSteps('Preußische G 10', 'g10l', true),
  );
  if (!chassis && variant !== 'tender') parts.push(...g10lBody());
  if (!chassis && variant !== 'engine')
    parts.push(
      ...[-1, 1].map((s) => lamp(-1, s)),
      ...g81Tender(g.deckZ, 'single').filter((p) => p.id !== 'g81:water-lid'),
    );
  return parts;
}
function bunkerPaint(part: Part) {
  if (part.id !== 'g81:coal-bunker') return part.shapes;
  return part.shapes.map((shape) =>
    shape.material === 'coal' ? shape : { ...shape, color: G81.black },
  );
}
function mount(part: Part): Part {
  if (part.id.startsWith('g10l:')) return part;
  const tender = part.parent === 'g81:tender';
  return {
    ...shiftedPart(part, tender ? -g.extension : 0),
    shapes: bunkerPaint(part),
    id: part.id.replace(/^[^:]+:/, 'g10l:'),
    parent: tender ? 'g10l:tender' : 'g10l:engine',
  };
}
export function g10lParts(
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
): Part[] {
  const parts = components(variant, m, moving).map(mount);
  const roots: Part[] = [{ id: 'g10l', origin: point(), shapes: [] }];
  for (const name of ['engine', 'tender'] as const) {
    if ((variant === 'engine' || variant === 'tender') && variant !== name)
      continue;
    const id = 'g10l:' + name;
    roots.push({
      id,
      parent: 'g10l',
      origin: point(),
      shapes: [],
      anchors: moving ? undefined : g10lAnchors(name, variant === 'chassis'),
    });
    roots.push(...parts.filter((p) => p.parent === id));
  }
  return roots;
}
export const g10lDisplayOffset = (variant: G3Variant) =>
  variant === 'engine'
    ? -g.engineCenter
    : variant === 'tender'
      ? -g.tenderCenter
      : 0;
export function placedG10lParts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  const offset = g10lDisplayOffset(variant);
  return placeAssembly(
    { id: 'g10l', parts: g10lParts(variant, m, moving) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(
      { ...p.position, x: p.position.x + offset },
      point(),
      angle,
    ),
    angle: p.angle + angle,
  }));
}
export const placedG10lMovingParts = (
  angle: number,
  m: G3Motion,
  v: G3Variant,
) => placedG10lParts(angle, v, m, true).filter((p) => p.shapes.length);
