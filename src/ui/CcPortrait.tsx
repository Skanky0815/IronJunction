import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import type { Vehicle } from '../shared/types';
import { ccVehicleVariant } from '../rendering/cc-vehicle';
import { ccCells, CC_VARIANTS } from '../rendering/cc-spec';
import { placedCcParts } from '../rendering/cc-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function CcPortrait({ vehicle }: { vehicle: Pick<Vehicle, 'model'> }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = ccVehicleVariant(vehicle);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedCcParts(variant),
        ccLabels(variant),
        () => setFailed(true),
        20,
      ),
    [variant],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${CC_VARIANTS[variant].label}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
function ccLabels(variant: Parameters<typeof ccCells>[0]) {
  return [
    ...coachPlates.cc(variant),
    ...ccCells(variant)
      .filter((c) => !c.abort)
      .map((c): [string, number, number] => [c.class, c.x, 2.01]),
  ];
}
