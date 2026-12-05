import { offsetSample } from '../../../simulation/geometry';
import { placeAssembly, point } from '../../modular/assembly';
import type { Part, PlacedPart } from '../../modular/assembly';
import { SLEEPER, sleeperTimber } from '../sleeper-model';
import { SLEEPER_3D, railCentre } from './track3d-profile';
import { bedShapes, railShapes } from './track3d-shapes';
import type { Span } from './track3d-shapes';

export type BedKind = 'sand' | 'ballast';
export type SleeperStation = { distance: number; paired: boolean };

export function sleeperStations(
  span: Span,
  origin = span.low,
): SleeperStation[] {
  const first = Math.ceil((span.low - origin + 0.15) / SLEEPER.spacing),
    last = Math.floor((span.high - origin - 0.15) / SLEEPER.spacing);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => ({
    distance: origin + (first + i) * SLEEPER.spacing,
    paired: false,
  }));
}

export function sleeperParts(
  span: Span,
  list: SleeperStation[],
  id: string,
): Part[] {
  const delta = (SLEEPER.width + SLEEPER.pairGap) / 2;
  return list.flatMap((s, i) =>
    (s.paired ? [-delta, delta] : [0]).map((shift, k) => {
      const p = offsetSample(span.geometry, s.distance + shift, 0);
      return {
        ...sleeperTimber(`${id}:sleeper:${i}:${k}`, 0),
        origin: point(p.x, p.y, SLEEPER_3D.top - SLEEPER.height),
        yaw: p.angle,
      };
    }),
  );
}

export function plainTrackParts(
  span: Span,
  kind: BedKind,
  id: string,
  sleepers = sleeperStations(span),
): Part[] {
  return [
    { id: `${id}:bed`, origin: point(), shapes: bedShapes(span, kind) },
    ...sleeperParts(span, sleepers, id),
    {
      id: `${id}:rails`,
      origin: point(),
      shapes: [
        ...railShapes(span, railCentre(1)),
        ...railShapes(span, railCentre(-1)),
      ],
    },
  ];
}

export function placedPlainTrack(
  span: Span,
  kind: BedKind,
  id: string,
): PlacedPart[] {
  return placeAssembly({ id, parts: plainTrackParts(span, kind, id) }, {});
}
