import { goodsPlates, ownedPlate } from '../rendering/goods-wagon-plates';
import { useEffect, useRef, useState } from 'react';
import { placedGml } from '../rendering/gml-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { Vehicle } from '../shared/types';
type Props = {
  vehicle: Pick<Vehicle, 'model' | 'administration'> &
    Partial<Pick<Vehicle, 'brakeCab' | 'load'>>;
};
export function GmlPortrait({ vehicle }: Props) {
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null),
    cab = vehicle.brakeCab ?? false,
    loaded = (vehicle.load ?? 0) > 0;
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedGml(cab, loaded),
        [ownedPlate(goodsPlates.gml(cab), vehicle.administration)],
        () => setFailed(true),
      ),
    [cab, loaded, vehicle.administration],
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
