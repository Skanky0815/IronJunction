import { useEffect, useRef, useState } from 'react';
import { placedGml } from '../rendering/gml-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { Vehicle } from '../shared/types';
export function GmlPortrait({
  vehicle,
}: {
  vehicle: Pick<Vehicle, 'model'> & Partial<Pick<Vehicle, 'brakeCab' | 'load'>>;
}) {
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null),
    cab = vehicle.brakeCab ?? false,
    loaded = (vehicle.load ?? 0) > 0;
  useEffect(
    () =>
      mountWagonPortrait(host.current!, placedGml(cab, loaded), [], () =>
        setFailed(true),
      ),
    [cab, loaded],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + vehicle.model}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
