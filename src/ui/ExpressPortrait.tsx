import { useEffect, useRef, useState } from 'react';
import type { Vehicle } from '../shared/types';
import { CORRIDOR_COACH_TEMPLATES } from '../shared/corridor-coach-templates';
import { expressVehicleVariant } from '../rendering/express-coach-vehicle';
import { placedExpressCoach } from '../rendering/express-coach-model';
import {
  EXPRESS_IDENTITIES,
  expressVariantLabel,
} from '../rendering/express-coach-spec';
import { EXPRESS_NUMBER_PLATE as PLATE } from '../rendering/express-coach-badges';
import type { ExpressVariant } from '../rendering/express-coach-spec';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function ExpressPortrait({
  vehicle,
}: {
  vehicle: Pick<Vehicle, 'model'>;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = expressVehicleVariant(vehicle)!;
  useEffect(
    () => mountExpressPortrait(host.current!, variant, () => setFailed(true)),
    [variant],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${expressVariantLabel(variant)}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}

function mountExpressPortrait(
  host: HTMLElement,
  variant: ExpressVariant,
  onError: () => void,
) {
  const spec = EXPRESS_IDENTITIES[variant];
  return mountWagonPortrait(
    host,
    placedExpressCoach(variant),
    [
      [spec.number, PLATE.x - 0.21, PLATE.z - 0.055],
      [spec.leftClass, -5.85, 1.79],
      [spec.rightClass, 6.05, 1.79],
      [`${spec.city} ${spec.number}`, -0.5, 1.13],
    ],
    onError,
    CORRIDOR_COACH_TEMPLATES[variant].length,
  );
}
