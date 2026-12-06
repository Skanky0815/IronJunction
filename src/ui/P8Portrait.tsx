import { useEffect, useRef, useState } from 'react';
import { placedP8Parts } from '../rendering/p8-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function P8Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(host.current!, placedP8Parts(), [], () =>
        setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische P 8 mit Tender"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
