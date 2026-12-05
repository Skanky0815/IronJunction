import { useEffect, useRef, useState } from 'react';
import { placedPwParts } from '../rendering/pw-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function PwPortrait({ load = 0 }: { load?: number }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedPwParts().filter((p) => load > 0 || !p.id.includes('luggage:')),
        [
          ['K.P.E.V.', -0.42, 1.85],
          ['Halle 4095', -0.42, 1.62],
        ],
        () => setFailed(true),
      ),
    [load],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Pw · zweiachsiger Gepäckwagen"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
