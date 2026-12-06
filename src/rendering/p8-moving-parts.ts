import { point, placeAssembly, transform } from './modular/assembly';
import { P8 } from './p8-spec';
import { p8Wheels } from './p8-chassis-components';
import { p8TenderBogies } from './p8-tender-bogies';
import { p8Articulate } from './p8-articulation';
import { p8BogieDrives } from './p8-bogie-drives';
import { p8LeadingBogie } from './p8-leading-bogie';
import { p8RunningGear } from './p8-running-gear';
import { p8Boiler } from './p8-boiler';
import { p8Tender } from './p8-tender';
import { p8Hatches } from './p8-hatches';
import { p8DisplayOffset, type P8Variant } from './p8-model';
import type { P8Motion } from './p8-motion';
import { optimizeG81Parts } from './g81-render-detail';
export const isP8MovingPart = (p: { id: string }) =>
  /:(spokes|counterweight)$/.test(p.id) ||
  /^p8:(leading[:-]|tender-bogie:)/.test(p.id) ||
  p.id === 'p8:leading' ||
  /^p8:(coupling-rods:|connecting-rod:|heusinger:|reverser$|sand-lid$|water-lid$)/.test(
    p.id,
  );
let lids: ReturnType<typeof p8Boiler> | undefined;

export function placedP8MovingParts(
  angle: number,
  motion: P8Motion,
  variant: P8Variant,
) {
  const parts = movingParts(motion, variant);
  return placeAssembly(
    {
      id: 'p8',
      parts: optimizeG81Parts(p8Articulate(parts, motion), 'p8:engine'),
    },
    p8BogieDrives(motion, variant),
  )
    .slice(3)
    .map((p) => ({
      ...p,
      position: transform(
        point(
          p.position.x + p8DisplayOffset(variant),
          p.position.y,
          p.position.z,
        ),
        point(),
        angle,
      ),
      angle: p.angle + angle,
    }));
}

function movingParts(m: P8Motion, variant: P8Variant) {
  const wheelRotation = (m.rotation * P8.radius) / 0.5;
  lids ??= [...p8Boiler(), ...p8Tender()].filter((p) =>
    /:(sand-lid|water-lid)$/.test(p.id),
  );
  return [
    { id: 'p8', origin: point(), shapes: [] },
    { id: 'p8:engine', parent: 'p8', origin: point(), shapes: [] },
    { id: 'p8:tender', parent: 'p8', origin: point(), shapes: [] },
    ...(variant === 'tender' ? [] : engineParts(m, wheelRotation)),
    ...(variant === 'engine' ? [] : p8TenderBogies(wheelRotation)),
    ...(variant === 'chassis' ? [] : p8Hatches(lids, m)),
  ].filter((p) =>
    variant === 'engine'
      ? !p.parent?.startsWith('p8:tender')
      : variant === 'tender'
        ? p.parent !== 'p8:engine' && p.parent !== 'p8:leading'
        : true,
  );
}

function engineParts(m: P8Motion, wheelRotation: number) {
  return [
    ...p8Wheels(P8.axles, P8.radius, true, false, m.rotation, false),
    ...p8LeadingBogie(wheelRotation).filter(
      (p) => p.id === 'p8:leading' || isP8MovingPart(p),
    ),
    ...p8RunningGear(m.rotation).filter(isP8MovingPart),
  ];
}
