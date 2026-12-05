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
