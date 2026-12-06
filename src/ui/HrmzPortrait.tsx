import { useEffect, useRef, useState } from 'react';
import { hrmzUnitParts } from '../rendering/hrmz-unit';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function HrmzPortrait({ cab }: { cab: boolean }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(host.current!, hrmzUnitParts(cab), [], () =>
        setFailed(true),
      ),
    [cab],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: HH · Drehschemelpaar${cab ? ' mit Bremserhaus' : ''}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
