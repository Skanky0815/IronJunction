import { useEffect, useRef, useState } from 'react';
import { placedFlatWagon } from '../rendering/flat-wagon-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import {
  flatWagonVariant,
  flatWagonLoad,
} from '../rendering/flat-wagon-vehicle';
import type { Vehicle } from '../shared/types';
type PortraitVehicle = Pick<Vehicle, 'model'> &
  Partial<Pick<Vehicle, 'load' | 'cargo'>>;
export function FlatWagonPortrait({ vehicle }: { vehicle: PortraitVehicle }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = flatWagonVariant(vehicle)!,
    load = flatWagonLoad({
      load: vehicle.load ?? 0,
      cargo: vehicle.cargo ?? '',
    });
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedFlatWagon(variant, load),
        [],
        () => setFailed(true),
      ),
    [variant, load],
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
