import { useEffect, useRef, useState } from 'react';
import { placedG81Parts } from '../rendering/g81-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function G81Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(host.current!, placedG81Parts(), [], () =>
        setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische G 8.1 mit Tender"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
