import { useEffect, useRef, useState } from 'react';
import { nmPlates } from '../rendering/nm-vehicle';
import { NM, placedNm } from '../rendering/nm-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function NmPortrait({ number }: { number?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(host.current!, placedNm(), nmPlates(number), () =>
        setFailed(true),
      ),
    [number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + NM.model}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
