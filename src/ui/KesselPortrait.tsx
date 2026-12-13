import { useEffect, useRef, useState } from 'react';
import { kesselPlates } from '../rendering/kessel-plate';
import { KESSEL_MODEL, placedKessel } from '../rendering/kessel-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function KesselPortrait({
  cab,
  number,
}: {
  cab: boolean;
  number?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedKessel(cab, 0, number),
        kesselPlates(cab, number),
        () => setFailed(true),
      ),
    [cab, number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + KESSEL_MODEL}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
