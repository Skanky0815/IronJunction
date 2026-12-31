import { saxA1Style } from '../shared/saxon-a1';
import type { Railway } from '../shared/railways';
import { omkPlate } from '../rendering/omk-lettering';
import { useEffect, useRef, useState } from 'react';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { placedOmkParts } from '../rendering/omk-model';
import { omkVehicleVariant } from '../rendering/omk-vehicle-layout';

type PortraitSpec = {
  model?: string;
  number?: string;
  brakeCab: boolean;
  administration?: Railway;
  length?: number;
  load?: number;
  capacity?: number;
  cargo?: string;
};
export function OmkPortrait({ vehicle }: { vehicle: PortraitSpec }) {
  const { host, failed } = usePortrait(vehicle);
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Omk Seitenansicht ${vehicle.brakeCab ? 'mit Bremserhaus' : 'mit offener Bremserbühne'}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
function usePortrait(vehicle: PortraitSpec) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const style = saxA1Style(vehicle.model ?? '');
  const number = vehicle.number?.match(/\d+$/)?.[0] ?? style?.number ?? '';
  const {
    brakeCab,
    administration = style ? 'sachsen' : 'preussen',
    length = 8.8,
    load = 0,
    capacity = 15,
    cargo = 'Leer',
  } = vehicle;
  useEffect(
    () =>
      mountPortrait(
        host.current!,
        { brakeCab, administration, length, load, capacity, cargo, number },
        () => setFailed(true),
      ),
    [brakeCab, administration, length, load, capacity, cargo, number],
  );
  return { host, failed };
}

function mountPortrait(
  host: HTMLElement,
  spec: Required<Omit<PortraitSpec, 'model'>>,
  onError: () => void,
) {
  const parts = placedOmkParts(
    omkVehicleVariant(spec),
    0,
    0,
    spec.load / Math.max(1, spec.capacity),
  );
  return mountWagonPortrait(
    host,
    parts,
    [omkPlate(spec.administration, spec.number)],
    onError,
  );
}
