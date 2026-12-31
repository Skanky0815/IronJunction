import { saxSsmlStyle } from '../shared/ssml-geometry';
import { goodsPlates, ownedPlate } from '../rendering/goods-wagon-plates';
import { useEffect, useRef, useState } from 'react';
import { placedSsml } from '../rendering/ssml-model';
import { ssmlLoad } from '../rendering/ssml-vehicle';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { Vehicle } from '../shared/types';
type PortraitVehicle = Pick<Vehicle, 'model' | 'administration'> &
  Partial<Pick<Vehicle, 'load' | 'cargo'>>;
export function SsmlPortrait({ vehicle }: { vehicle: PortraitVehicle }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const load = ssmlLoad({
    load: vehicle.load ?? 0,
    cargo: vehicle.cargo ?? '',
  });
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedSsml(load, 0, undefined, saxSsmlStyle(vehicle.model)),
        [ownedPlate(goodsPlates.ssml, vehicle.administration)],
        () => setFailed(true),
      ),
    [load, vehicle.administration, vehicle.model],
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
