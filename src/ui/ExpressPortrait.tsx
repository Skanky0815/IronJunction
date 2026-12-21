import {
  bayPost,
  gwl,
  localKey,
  isLocalKey,
  localCars,
} from '../shared/bay-local-spec';
import { useEffect, useRef, useState } from 'react';
import type { Vehicle } from '../shared/types';
import { expressVehicleVariant } from '../rendering/express-coach-vehicle';
import { expressVariantLabel } from '../rendering/express-coach-spec';
import { mountExpressPortrait } from '../rendering/express-coach-portrait';
export function ExpressPortrait({
  vehicle,
}: {
  vehicle: Pick<Vehicle, 'model'>;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant =
    vehicle.model === gwl.name
      ? 'gwl'
      : vehicle.model === bayPost.name
        ? 'pwpostl'
        : (localKey(vehicle.model) ?? expressVehicleVariant(vehicle)!);
  useEffect(
    () => mountExpressPortrait(host.current!, variant, () => setFailed(true)),
    [variant],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${variant === 'gwl' ? gwl.name : variant === 'pwpostl' ? bayPost.name : isLocalKey(variant) ? localCars[variant].name : expressVariantLabel(variant)}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
