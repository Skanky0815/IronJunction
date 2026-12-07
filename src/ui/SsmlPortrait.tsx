import { useEffect, useRef, useState } from 'react';
import { placedSsml } from '../rendering/ssml-model';
import { ssmlLoad } from '../rendering/ssml-vehicle';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { Vehicle } from '../shared/types';
export function SsmlPortrait({
  vehicle,
}: {
  vehicle: Pick<Vehicle, 'model'> & Partial<Pick<Vehicle, 'load' | 'cargo'>>;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const load = ssmlLoad({
    load: vehicle.load ?? 0,
    cargo: vehicle.cargo ?? '',
  });
  useEffect(
    () =>
      mountWagonPortrait(host.current!, placedSsml(load), [], () =>
        setFailed(true),
      ),
    [load],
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
