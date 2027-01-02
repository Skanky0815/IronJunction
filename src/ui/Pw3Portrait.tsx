import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPw3Parts } from '../rendering/pw3-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

type Props = { load?: number; number?: string };
export function Pw3Portrait({ load = 0, number }: Props) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedPw3Parts(0, !!number).filter(
          (p) => load > 0 || !p.id.startsWith('pw3:parcel:'),
        ),
        portraitLabels(number),
        () => setFailed(true),
      ),
    [load, number],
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

function portraitLabels(
  number?: string,
): import('../rendering/g10-portrait').PortraitLabel[] {
  return number
    ? [
        [number, 0.45, 2.48],
        ['Mecklenburg · Schwerin', 0.45, 2.85],
      ]
    : [['Pw3 · Essen 3786', 2.12, 2.2], coachPlates.pw3];
}
