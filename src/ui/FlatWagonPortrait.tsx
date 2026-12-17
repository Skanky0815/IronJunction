import { goodsPlates, ownedPlate } from '../rendering/goods-wagon-plates';
import { useEffect, useRef, useState } from 'react';
import { placedFlatWagon } from '../rendering/flat-wagon-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import {
  flatWagonVariant,
  flatWagonLoad,
} from '../rendering/flat-wagon-vehicle';
import type { Vehicle } from '../shared/types';
type PortraitVehicle = Pick<Vehicle, 'model' | 'administration'> &
  Partial<Pick<Vehicle, 'load' | 'cargo'>>;
export function FlatWagonPortrait({ vehicle }: { vehicle: PortraitVehicle }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = flatWagonVariant(vehicle)!,
    load = flatWagonLoad({
      model: vehicle.model,
      load: vehicle.load ?? 0,
      cargo: vehicle.cargo ?? '',
    });
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedFlatWagon(variant, load),
        [ownedPlate(goodsPlates.flat(variant), vehicle.administration)],
        () => setFailed(true),
      ),
    [variant, load, vehicle.administration],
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
