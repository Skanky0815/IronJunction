import { useEffect, useRef, useState } from 'react';
import { placedT11Parts } from '../rendering/t11-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function T11Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedT11Parts(),
        [
          ['7502', 0.3, 2.34],
          ['K.P.E.V. · T 11', -2.02, 2],
        ],
        () => setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische T 11"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
