import { useEffect, useRef, useState } from 'react';
import { placedT3Parts } from '../rendering/t3-model';
import { T3 } from '../rendering/t3-spec';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function T3Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedT3Parts(),
        [
          ['6101', 2.18 + T3.center, 2.25],
          ['K.P.E.V. · T 3', -1.3 + T3.center, 1.93],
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
      aria-label="Seitenansicht: Preußische T 3"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
