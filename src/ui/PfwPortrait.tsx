import { goodsPlates } from '../rendering/goods-wagon-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPfw } from '../rendering/pfw-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { Vehicle } from '../shared/types';
export function PfwPortrait({
  vehicle,
}: {
  vehicle: Pick<Vehicle, 'model'> & Partial<Pick<Vehicle, 'load'>>;
}) {
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null),
    loaded = (vehicle.load ?? 0) > 0;
  useEffect(
    () =>
      mountWagonPortrait(host.current!, placedPfw(), [goodsPlates.pfw], () =>
        setFailed(true),
      ),
    [loaded],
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
