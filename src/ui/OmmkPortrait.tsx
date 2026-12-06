import { useEffect, useRef, useState } from 'react';
import type { Vehicle } from '../shared/types';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { placedOmmkParts } from '../rendering/ommk-model';
import { ommkVehicleVariant, OTMMK_MODEL } from '../rendering/ommk-vehicle';
import { ommkSpec } from '../rendering/ommk-spec';
type PortraitSpec = Pick<Vehicle, 'model'> &
  Partial<Pick<Vehicle, 'brakeCab' | 'load' | 'capacity' | 'cargo'>>;
export function OmmkPortrait({ vehicle }: { vehicle: PortraitSpec }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = portraitVariant(vehicle);
  const fill = Math.max(
    0,
    Math.min(1, (vehicle.load ?? 0) / Math.max(1, vehicle.capacity ?? 20)),
  );
  useEffect(() => {
    const spec = ommkSpec(variant);
    return mountWagonPortrait(
      host.current!,
      placedOmmkParts(variant, 0, fill),
      [[spec.high ? 'Otmmk[u]' : 'Ommk[u]', -2.68 - spec.center, 1.83]],
      () => setFailed(true),
      spec.length,
    );
  }, [variant, fill]);
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`${vehicle.model === OTMMK_MODEL ? 'Otmmk' : 'Ommk'} Seitenansicht`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}

function portraitVariant(vehicle: PortraitSpec) {
  return ommkVehicleVariant({
    model: vehicle.model,
    brakeCab: vehicle.brakeCab ?? vehicle.model === OTMMK_MODEL,
    load: vehicle.load ?? 0,
    cargo: vehicle.cargo ?? 'Kohle',
  });
}
