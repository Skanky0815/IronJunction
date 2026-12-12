import { coachPlates } from '../rendering/coach-plates';
import { wagonClass } from '../simulation/wagon-classes';
import { useEffect, useRef, useState } from 'react';
import type { Vehicle } from '../shared/types';
import { coachVehicleLivery } from '../rendering/compartment-coach-vehicle';
import { placedCoachParts } from '../rendering/compartment-coach-model';
import {
  COACH_LIVERIES,
  coachDoorX,
} from '../rendering/compartment-coach-spec';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function CompartmentCoachPortrait({
  vehicle,
}: {
  vehicle: Pick<Vehicle, 'model'>;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = coachVehicleLivery(vehicle);
  const length = wagonClass(vehicle.model)?.length ?? 12;
  useEffect(() => {
    return mountWagonPortrait(
      host.current!,
      placedCoachParts(variant, 0, length),
      [...coachLabels(variant, length), coachPlates.compartment(length)],
      () => setFailed(true),
      20,
    );
  }, [variant, length]);
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${COACH_LIVERIES[variant].label}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}

function coachLabels(
  variant: keyof typeof COACH_LIVERIES,
  length: number,
): [string, number, number][] {
  return COACH_LIVERIES[variant].classes.map((c, i) => [
    c,
    (coachDoorX(i) * length) / 12,
    2,
  ]);
}
