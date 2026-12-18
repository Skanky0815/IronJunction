import type { Network } from '../shared/types';
import { nearest } from '../simulation/geometry';
import { placedCrossingParts } from './crossing-study-model';
import { crossingWireRoute } from './crossing-wire-route';
import { placeAssembly, point, type PlacedPart } from './modular/assembly';
import { WESTHAFEN_ACCESS, westhafenScenery } from './westhafen-sites';
import {
  CROSSING_SURFACE_LEVEL as deck,
  CROSSING_HALF_SPAN as span,
} from './road-crossing-ramps';
import { CROSSING_BARRIER_DISTANCE as setback } from './crossing-layout';
import { shearPart } from './wire-drape';

const { x, y, width, spacing } = WESTHAFEN_ACCESS;
export function accessCrossings(network: Network) {
  if (!westhafenScenery() || !network.edges.g1o || !network.edges.gnel) return;
  return ['g1o', 'gnel'].map((edgeId, i) => {
    const p = { x, y: y - i * spacing };
    const { distance } = nearest(network.edges[edgeId].geometry, p);
    return { ...p, edgeId, distance, angle: 0, width };
  });
}

const wire = (p: PlacedPart) =>
  p.id === 'crossing:wires' || p.id.startsWith('underpass:');
export function accessGates(open: number) {
  const parts = placedCrossingParts('complete', open, 0, undefined, width);
  const ducts = crossingWireRoute(width, spacing);
  return [
    ...parts.filter((p) => !wire(p) && !p.id.startsWith('crossing:')),
    ...placeAssembly({ id: 'access-ducts', parts: ducts }, {}),
  ];
}

function gateHeight(p: { x: number; y: number }) {
  const north = p.y < -spacing / 2;
  const d = north ? -p.y - spacing : p.y;
  const run = (north ? 8 : 11) - span;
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

export function liftAccessGate(p: PlacedPart): PlacedPart {
  if (wire(p)) return shearPart(p, gateHeight);
  const north = ['keeper:', 'winch:', 'west:', 'warning:north'].some((prefix) =>
    p.id.startsWith(prefix),
  );
  const pos = p.position;
  const dy = north ? -spacing : 0;
  const barrier = p.id.startsWith('west:') || p.id.startsWith('east:');
  const z = barrier
    ? gateHeight({
        x: width / 2 + 0.4,
        y: north ? -spacing - setback : setback,
      })
    : 0.016;
  return { ...p, position: point(pos.x, pos.y + dy, pos.z + z) };
}
