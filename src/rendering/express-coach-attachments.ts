import { isDining } from '../shared/dining-coaches';
import { placedStationPerson } from './station-people-model';
import { isBadExpress } from '../shared/bad-express';
import { isThreeAxle } from '../shared/three-axle-coaches';
import { isSaxCoach } from '../shared/sax-express';
import { isBayCoach } from '../shared/bay-express';
import { expressPassengerParts } from './express-coach-passengers';
import { point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { expressAnchors, expressSeatSlots } from './express-coach-anchors';
import { EXPRESS as E } from './express-coach-spec';
import type { ExpressModel } from './express-coach-spec';
import { placedSeatedPerson } from './station-seated-model';
import { mountedShunter } from './personnel-mounts';
import { placeTailParts, tailSignalPart } from './tail-signal-model';
import { box } from './platform-primitives';
export type ExpressStudy = 'none' | 'fittings' | 'passengers';
const cache = new Map<string, PlacedPart[]>();
export function expressStudyParts(
  variant: ExpressModel,
  study: ExpressStudy,
  angle: number,
) {
  const key = `${variant}/${study}`;
  let parts = cache.get(key);
  if (!parts) {
    parts =
      study === 'fittings'
        ? fittings(variant)
        : study === 'passengers'
          ? interior(variant)
          : [];
    cache.set(key, parts);
  }
  return parts.map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function fittings(variant: ExpressModel) {
  const anchors = expressAnchors(variant);
  return [
    ...mountedShunter(anchors['shunter:-1'], -1, 'door-ladder'),
    ...[-1, 1].flatMap((side) =>
      placeTailParts([tailSignalPart('upper', anchors[`tail:1:${side}`])], 0),
    ),
  ];
}
function interior(variant: ExpressModel): PlacedPart[] {
  if (isDining(variant))
    return [
      ...expressPassengerParts(variant, 10),
      ...placedStationPerson(
        'worker',
        point(4.4, -0.23, E.floor),
        -Math.PI / 2,
        false,
      ),
    ];

  if (
    isBadExpress(variant) ||
    isThreeAxle(variant) ||
    isSaxCoach(variant) ||
    isBayCoach(variant)
  )
    return expressPassengerParts(variant, 12);
  return compartmentInterior(variant);
}
function compartmentInterior(variant: ExpressModel): PlacedPart[] {
  return expressSeatSlots(variant)
    .filter((_, i) => i % 12 >= 2 && i % 12 <= 3)
    .flatMap((seat, i) => [
      {
        id: `express-seat:${seat.id}`,
        origin: point(),
        position: seat.position,
        angle: seat.angle,
        shapes: [
          box(-0.2, -0.3, -0.045, 0.4, 0.6, 0.045, 0x8c7856, 'platformWood'),
          box(-0.24, -0.3, 0, 0.04, 0.6, 0.5, 0x8c7856, 'platformWood'),
          box(
            -0.13,
            -0.22,
            E.floor - seat.position.z,
            0.26,
            0.44,
            0.43,
            E.black,
          ),
        ],
      },
      ...placedSeatedPerson(
        i % 2 ? 'lady' : 'traveller',
        seat.position,
        seat.angle,
      ),
    ]);
}
export function expressStudyVisible(p: PlacedPart, study: ExpressStudy) {
  return (
    study !== 'passengers' ||
    !(
      p.id === 'express:wall:1' ||
      p.id.includes('roof') ||
      p.id.includes('clerestory') ||
      p.id.includes('eave-fascia')
    )
  );
}
