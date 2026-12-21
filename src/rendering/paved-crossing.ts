import type { CrossingPlan } from '../levels/roads';
export type PavedSite = {
  width: number;
  spacing: number;
  paving: NonNullable<CrossingPlan['paving']>;
  angle: number;
};
import { placedCrossingParts } from './crossing-study-model';
import { crossingWireRoute } from './crossing-wire-route';
import {
  placeAssembly,
  point,
  transform,
  type PlacedPart,
} from './modular/assembly';
import {
  CROSSING_SURFACE_LEVEL as deck,
  CROSSING_HALF_SPAN as span,
} from './road-crossing-ramps';
import { CROSSING_BARRIER_DISTANCE as setback } from './crossing-layout';
import { shearPart } from './wire-drape';

const wire = (p: PlacedPart) =>
  p.id === 'crossing:wires' || p.id.startsWith('underpass:');
export function pavedGates(open: number, { width, spacing }: PavedSite) {
  const parts = placedCrossingParts('complete', open, 0, undefined, width);
  const ducts = crossingWireRoute(width, spacing);
  return [
    ...parts.filter((p) => !wire(p) && !p.id.startsWith('crossing:')),
    ...placeAssembly({ id: 'access-ducts', parts: ducts }, {}),
  ];
}

function gateHeight(
  { width, spacing, paving }: PavedSite,
  p: { x: number; y: number },
) {
  const north = p.y < -spacing / 2;
  const d = north ? -p.y - spacing : p.y;
  const run = (north ? paving.before : paving.after) - span;
  const edge = Math.min(
    1,
    Math.max(0, (width / 2 + 1.1 - Math.abs(p.x)) / 1.1),
  );
  return (
    0.015 +
    edge *
      (0.04 + (deck - 0.055) * Math.min(1, Math.max(0, 1 - (d - span) / run)))
  );
}

function lift(site: PavedSite, p: PlacedPart): PlacedPart {
  const { width, spacing } = site;
  if (wire(p)) return shearPart(p, (q) => gateHeight(site, q));
  const north = ['keeper:', 'winch:', 'west:', 'warning:north'].some((prefix) =>
    p.id.startsWith(prefix),
  );
  const pos = p.position;
  const dy = north ? -spacing : 0;
  const barrier = p.id.startsWith('west:') || p.id.startsWith('east:');
  const z = barrier
    ? gateHeight(site, {
        x: width / 2 + 0.4,
        y: north ? -spacing - setback : setback,
      })
    : 0.016;
  return { ...p, position: point(pos.x, pos.y + dy, pos.z + z) };
}

export function liftGate(site: PavedSite, p: PlacedPart): PlacedPart {
  const part = lift(site, p);
  return {
    ...part,
    position: transform(part.position, point(), site.angle),
    angle: part.angle + site.angle,
  };
}
