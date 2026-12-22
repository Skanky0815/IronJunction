import { hasBay309Cover } from '../rendering/bay309-cover';
import { flatPlates } from '../rendering/goods-wagon-plates';
import { useEffect, useMemo, useRef, useState } from 'react';
import { placedFlatWagon } from '../rendering/flat-wagon-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import {
  flatWagonVariant,
  flatWagonLoad,
} from '../rendering/flat-wagon-vehicle';
import type { Vehicle } from '../shared/types';
type PortraitVehicle = Pick<Vehicle, 'model' | 'administration'> &
  Partial<Pick<Vehicle, 'number' | 'load' | 'cargo' | 'livery'>>;
export function FlatWagonPortrait({ vehicle }: { vehicle: PortraitVehicle }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = flatWagonVariant(vehicle)!,
    load = usePortraitLoad(vehicle);
  const cover = hasBay309Cover(vehicle.model, vehicle.number)
    ? Number(load !== 'empty')
    : undefined;
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedFlatWagon(variant, load, 0, 0, 0, cover),
        flatPlates(variant, vehicle.administration, vehicle.number),
        () => setFailed(true),
      ),
    [variant, load, cover, vehicle.administration, vehicle.number],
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

function usePortraitLoad(vehicle: PortraitVehicle) {
  return useMemo(
    () =>
      flatWagonLoad({
        model: vehicle.model,
        load: vehicle.load ?? 0,
        cargo: vehicle.cargo ?? '',
      }),
    [vehicle.model, vehicle.load, vehicle.cargo],
  );
}
