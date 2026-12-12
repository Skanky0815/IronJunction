import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPw3Parts } from '../rendering/pw3-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function Pw3Portrait({ load = 0 }: { load?: number }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedPw3Parts().filter(
          (p) => load > 0 || !p.id.startsWith('pw3:parcel:'),
        ),
        [['Pw3 · Essen 3786', 2.12, 2.2], coachPlates.pw3],
        () => setFailed(true),
      ),
    [load],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Pw3 · dreiachsiger Gepäckwagen"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
